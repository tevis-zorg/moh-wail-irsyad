import Image from 'next/image';
import { getPublishedPerformances } from "../../../lib/portfolio/performances"
import type { PublishedPerformance } from '../../../lib/portfolio/performances';

export const dynamic = 'force-dynamic';

export default async function GalleryPage() {
    const galleryPerformance = await getPublishedPerformances();

    const photoGroups = new Map <string, PublishedPerformance[]>();
    for (const record of galleryPerformance.records) {
        const group = photoGroups.get(record.title) ?? [];
        group.push(record);
        photoGroups.set(record.title, group);
    }

    return (
        <section aria-labelledby="photos-title" className="space-y-8" id="photos">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-portfolio-border pb-4">
              <div>
                <p className="mt-5 text-xs tracking-[0.18em] text-portfolio-accent">
                  PERFORMANCE GALLERY
                </p>
                <h3 className="font-serif text-3xl text-portfolio-text" id="photos-title">
                  Photos
                </h3>
              </div>
            </div>

            {galleryPerformance.error ? (
              <p className="border border-red-900/70 p-5 text-sm leading-7 text-red-200" role="alert">
                Photos are temporarily unavailable. Please try again later.
              </p>
            ) : galleryPerformance.records.length === 0 ? (
              <p className="text-sm leading-7 text-portfolio-muted" role="status">
                No published photos are available yet.
              </p>
            ) : (
              <div className="space-y-12">
                {Array.from(photoGroups, ([eventName, records]) => (
                  <section aria-label={`Photos from ${eventName}`} className="space-y-5" key={eventName}>
                    <h4 className="font-serif text-2xl text-portfolio-text">{eventName}</h4>
                    <div className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4">
                      {records.map((record) => (
                        <article className="min-w-[82vw] snap-start sm:min-w-[46vw] lg:min-w-[31vw]" key={record.id}>
                          <a
                            aria-label={`Open ${record.title} from ${record.event_name}`}
                            className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-portfolio-accent"
                            href={`/api/image/${encodeURIComponent(record.drive_file_id)}`}
                            rel="noreferrer"
                            target="_blank"
                          >
                            <div className="relative aspect-[4/3] overflow-hidden border border-portfolio-border bg-portfolio-background">
                              <Image
                                alt={`${record.title} — ${record.event_name}`}
                                className="object-cover"
                                fill
                                sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 82vw"
                                src={`/api/image/${encodeURIComponent(record.drive_file_id)}`}
                              />
                            </div>
                          </a>
                          <div className="pt-4">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                              <h5 className="font-serif text-xl text-portfolio-text">{record.title}</h5>
                              {record.year ? (
                                <p className="text-xs tracking-wide text-portfolio-muted">{record.year}</p>
                              ) : null}
                            </div>
                            {record.description ? (
                              <p className="mt-2 text-sm leading-6 text-portfolio-muted">
                                {record.description}
                              </p>
                            ) : null}
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </section>
    )
}