import { Readable } from "node:stream";

import { getDriveClient } from "../../../../lib/google-drive/client";
import { createClient } from "../../../../lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DOCUMENT_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.google-apps.document",
  "application/vnd.google-apps.presentation",
]);

const GOOGLE_WORKSPACE_MIME_TYPES = new Set([
  "application/vnd.google-apps.document",
  "application/vnd.google-apps.presentation",
]);

const FILE_ID_PATTERN = /^[A-Za-z0-9_-]{10,200}$/;

function errorResponse(message: string, status: number) {
  return Response.json(
    { error: message },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}

function normalizeMimeType(value: string | null | undefined) {
  return value?.split(";", 1)[0]?.trim().toLowerCase() ?? "";
}

function getGoogleStatus(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null) {
    return undefined;
  }

  if ("code" in error && typeof error.code === "number") {
    return error.code;
  }

  if ("response" in error) {
    const response = error.response;
    if (
      typeof response === "object" &&
      response !== null &&
      "status" in response &&
      typeof response.status === "number"
    ) {
      return response.status;
    }
  }

  return undefined;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ fileId: string }> },
) {
  const { fileId } = await context.params;

  if (!FILE_ID_PATTERN.test(fileId)) {
    return errorResponse("Invalid file ID.", 400);
  }

  let record: { title: string; drive_file_id: string; mime_type: string; } | null = null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("research_papers")
      .select("title, drive_file_id, mime_type")
      .eq("drive_file_id", fileId)
      .eq("is_published", true)
      .maybeSingle();

    if (error) {
      return errorResponse("Paper is temporarily unavailable.", 500);
    }

    record = data;
    console.log(record)
  } catch {
    return errorResponse("Paper is temporarily unavailable.", 500);
  }

  if (!record) {
    return errorResponse("Paper not found.", 404);
  }

  if (!DOCUMENT_MIME_TYPES.has(record.mime_type)) {
    return errorResponse("Unsupported paper type.", 415);
  }

  try {
    const drive = getDriveClient();
    const metadataResponse = await drive.files.get({
      fileId: record.drive_file_id,
      fields: "id,mimeType,name",
      supportsAllDrives: true,
    });
    
    const sourceMimeType = normalizeMimeType(metadataResponse.data.mimeType);
    const dbMimeType = normalizeMimeType(record.mime_type);
    const isWorkSpace = GOOGLE_WORKSPACE_MIME_TYPES.has(sourceMimeType);    
    
    if (
      metadataResponse.status !== 200 ||
      metadataResponse.data.id !== record.drive_file_id ||
      (!isWorkSpace && dbMimeType && sourceMimeType !== dbMimeType) ||
      !DOCUMENT_MIME_TYPES.has(sourceMimeType)
    ) {
      return errorResponse("Paper is unavailable.", 502);
    }

    // try {
    //   await drive.permissions.create(
    //     {
    //       fileId: record.drive_file_id,
    //       requestBody: {
    //         role: 'reader',
    //         type: 'anyone',
    //       },
    //       supportsAllDrives: true,
    //     }
    //   )
    // } catch (error) {
    //   if (getGoogleStatus(error) !== 409) throw error; // Ignore if request already exist.
    // }

    // try {
    //   await drive.files.update({
    //     fileId,
    //     requestBody: {
    //       copyRequiresWriterPermission: true,
    //       downloadRestrictions: {
    //         itemDownloadRestriction: { 
    //           restrictedForReaders: true 
    //         },
    //       },
    //     },
    //     supportsAllDrives: true,
    //   });
    // } catch (error) {
    //   console.error("Drive restriction update failed.", {
    //     status: getGoogleStatus(error) ?? "uknown",
    //     errMessage: error instanceof Error ? error.message : error,
    //     causeMessage: error instanceof Error ? error.cause : error,
    //   })
    // }

    let mediaStream: Readable;
    let responseMimeType: string;
    let mediaHeaders: Record<string, string | string[] | undefined>;
    let mediaStatus: number;

    if (GOOGLE_WORKSPACE_MIME_TYPES.has(sourceMimeType)) {
      const exportResponse = await drive.files.export(
        { fileId: record.drive_file_id, mimeType: "application/pdf" },
        { responseType: "stream" },
      );

      mediaStream = exportResponse.data;
      mediaHeaders = exportResponse.headers as Record<string, string | string[] | undefined>;
      mediaStatus = exportResponse.status;
      responseMimeType = "application/pdf";
    } else {
      const mediaResponse = await drive.files.get(
        {
          fileId: record.drive_file_id,
          alt: "media",
          supportsAllDrives: true,
        },
        { responseType: "stream" },
      );

      const mediaHeaderMimeType = normalizeMimeType(mediaResponse.headers["content-type"]);
      if (
        mediaHeaderMimeType && 
        mediaHeaderMimeType !== "application/octet-stream" &&
        mediaHeaderMimeType !== sourceMimeType
      ) {
        mediaResponse.data.destroy();
        return errorResponse("Paper is unavailable.", 502);
      }

      mediaStream = mediaResponse.data;
      mediaHeaders = mediaResponse.headers;
      mediaStatus = mediaResponse.status;
      responseMimeType = sourceMimeType;
    }

    if (mediaStatus !== 200) {
      mediaStream.destroy();
      return errorResponse("Paper is unavailable.", 502);
    }

    const safeFileName = record.title.replace(/[^\w.-]+/g, "_");
    const headers = new Headers({
      "Content-Type": responseMimeType,
      "Content-Disposition": `inline; filename="${safeFileName}-${fileId}"`,
      "Cache-Control": "no-store, private",
      "X-Content-Type-Options": "nosniff",
    });

    const contentLength = mediaHeaders["content-length"];
    if (typeof contentLength === "string" && /^\d+$/.test(contentLength)) {
      headers.set("Content-Length", contentLength);
    }
    
    const body = Readable.toWeb(mediaStream) as ReadableStream<Uint8Array>;
    return new Response(body, { status: 200, headers });
    
  } catch (error) {
    const status = getGoogleStatus(error) === 404 ? 404 : 502;
    const message = status === 404 ? "Paper not found." : "Paper is unavailable.";
    console.error("Google Drive paper request failed", {
      status: getGoogleStatus(error) ?? "unknown",
      message: error instanceof Error ? error.message : error,
    });
    return errorResponse(message, status);
  }
}
