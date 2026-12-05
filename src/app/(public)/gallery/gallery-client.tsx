"use client"

import Link from "next/link"
import Image from "next/image"
import { useMemo, useState } from 'react';
import type { AlbumSummary } from '../../../lib/portfolio/performances'

type Category = "all" | "solo" | "collaboration";

const LABELS: Record<Category, string> = {
    all: "All Performance",
    solo: "Solo Performance",
    collaboration: "Collaborative Performance",
};

export function GalleryClient({ albums }: { albums: AlbumSummary[] }) {
    const [active, setActive] = useState<Category>("all");

    const filteredAlbum = useMemo (
        () => (
            active === "all" ? albums : albums.filter( (a) => a.category === active )
        ), [albums, active]
    );

    return (

        <div>
            <div className="mb-8 flex flex-rwap-reverse gap-3">
                {(Object.keys(LABELS) as Category[]).map((cat) => (
                    <button
                        key={cat}
                        onClick={() => setActive(cat)}
                        className={`rounded-full px-5 py-2 text-sm font-medium transition ${
                            active === cat
                            ? "bg-black text-white"
                            : "bg-gray text-cyan-300 hover:bg-slate-500"
                            }`}
                    >
                        {LABELS[cat]}
                    </button>
                ))}
            </div>

            {filteredAlbum.length === 0 ? (
                <p className="text-gray-500">No performance in this category yet</p>
            ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

                    {filteredAlbum.map((album) => (
                        <Link
                        key={album.slug}
                        href={`/gallery/${album.slug}`}
                        className="group overflow-hidden rounded-lg bg-gray-100"
                        >

                        <div className="relative aspect-square">
                            <Image
                                src={`/api/image/${album.coverFileId}`}
                                alt={album.title}
                                fill
                                className="object-cover transition duration-300 group-hover:scale-105"
                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            />

                            <span className="absolute bottom-2 right-2 rounded-full bg-black/70 px-2 py-0.5 text-xs text-white">
                                {album.photoCount} Photo
                            </span>
                        </div>

                        <div className="p-3">
                            <p className="font-medium">{album.title}</p>
                            <p className="text-sm text-gray-600">
                                {album.event_name}
                                {album.year? ` . ${album.year}` : ""}
                            </p>

                        </div>
                    </Link>
                    ))}

                </div>
            )}
        </div>
    );
}