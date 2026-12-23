import { createClient } from "../supabase/server";

const APPROVED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];


export type PublishedPerformance = {
  id: string;
  title: string;
  event_name: string;
  description: string | null;
  year: number | null;
  drive_file_id: string;
};

export type AlbumSummary = {
  slug: string;
  title: string;
  event_name: string;
  year: number | null;
  category: "solo" | "collaboration";
  coverFileId: string;
  photoCount: number;
}

export type AlbumPhoto = {
  id: string;
  title: string;
  event_name: string;
  year: number | null;
  drive_file_id: string;
  photo_sort_order: number;  
}

export type PublishedPerformancesResult =
  | { records: PublishedPerformance[]; error: false }
  | { records: []; error: true };

export async function getPublishedPerformances(): Promise<PublishedPerformancesResult> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("performances")
      .select("id, title, event_name, description, year, drive_file_id")
      .eq("is_published", true)
      .in("mime_type", APPROVED_IMAGE_MIME_TYPES)
      .order("event_name", { ascending: true })
      .order("year", { ascending: false, nullsFirst: false })
      .order("title", { ascending: true });

    if (error) {
      return { records: [], error: true };
    }

    return { records: data ?? [], error: false };
  } catch {
    return { records: [], error: true };
  }
}

export async function getPublishedAlbums(): Promise <{
  albums: AlbumSummary[];
  error: boolean;
}> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
    .from("performances")
    .select("id, title, event_name, year, drive_file_id, album_slug, category, is_cover, photo_sort_order")
    .eq("is_published", true)
    .in("mime_type", APPROVED_IMAGE_MIME_TYPES)
    .not("album_slug", "is", null)
    .order("album_slug", { ascending: true })
    .order("is_cover", { ascending: false })
    .order("photo_sort_order", { ascending: true })

    const albmSummaryMap = new Map<string, AlbumSummary>();

    for (const row of data ?? []) {

      if (!row.album_slug) continue;

      const existingSumAlbm = albmSummaryMap.get(row.album_slug);
      
      if (!existingSumAlbm) {
        albmSummaryMap.set(row.album_slug, {
          slug: row.album_slug,
          title: row.title,
          event_name: row.event_name,
          year: row.year,
          category: row.category,
          coverFileId: row.drive_file_id,
          photoCount: 1,
        });
      } else {
        existingSumAlbm.photoCount += 1;
        if (row.is_cover) existingSumAlbm.coverFileId = row.drive_file_id;
      }

    }

    return { albums: Array.from(albmSummaryMap.values()), error: false };

  } catch {
    return { albums: [], error: true }
  }
}

export async function getAlbumBySlug(slug:string) : Promise <{
  album: AlbumSummary | null;
  photos: AlbumPhoto[];
  error: boolean;
}> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
    .from("performances")
    .select(
      "id, title, event_name, year, drive_file_id, album_slug, category, is_cover, photo_sort_order"
    )
    .eq("is_published", true)
    .eq("album_slug", slug)
    .in("mime_type", APPROVED_IMAGE_MIME_TYPES)
    .order("is_cover", { ascending: true })
    .order("photo_sort_order", { ascending: true })

    if (error) return { album: null, photos: [], error: true }
    if (!data || data.length === 0) return { album:null, photos: [], error: true }

    const firstSlug = data[0];

    const album: AlbumSummary = {
      slug: firstSlug.album_slug,
      title: firstSlug.title,
      event_name: firstSlug.event_name,
      year: firstSlug.year,
      category: firstSlug.category,
      coverFileId: firstSlug.drive_file_id,
      photoCount: data.length,
    }

    const photos: AlbumPhoto[] = data.map((row) => (
      {
      id: row.id,
      title: row.title,
      event_name: row.event_name,
      year: row.year,
      drive_file_id: row.drive_file_id,
      photo_sort_order: row.photo_sort_order,
      }
    ));

    return { album, photos, error: false}

  } catch {

    return { album: null, photos: [], error: false }
    
  }
}