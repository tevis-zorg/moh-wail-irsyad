"use client";

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import type { AlbumPhoto } from '../../../../lib/portfolio/performances'

export function AlbumLightbox({ photos }: { photos:AlbumPhoto[] }) {
    const [index, setIndex] = useState<number | null>(null);

    const close =  useCallback (() => setIndex(null), []);
    const prevPhoto = useCallback(
        () => setIndex((i) => (i === null ? i : (i - 1 + photos.length) % photos.length)),
        [photos.length]
    );
    const nextPhoto = useCallback(
        () => setIndex((i) => (i === null ? i : (i + 1) % photos.length)),
        [photos.length]
    )

    useEffect(() => {
        if (index === null) return;
        const onKey = (e:KeyboardEvent) => {
            if(e.key === "escape") close();
            if(e.key === "ArrowLeft") prevPhoto();
            if(e.key === "ArrowRight") nextPhoto();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [index, close, prevPhoto, nextPhoto]);

    return (
        <>
            <div className='grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4'>
                {photos.map((photo, i) => (
                    <button
                        key={photo.id}
                        onClick={() => setIndex(i)}
                        className='relative aspect-square overflow-hidden rounded-lg bg-gray-100'
                    >
                        <div>
                            <Image
                                src = {`/api/image/${photo.drive_file_id}`}
                                alt={photo.event_name}
                                fill
                                className='object-cover transition duration-300 hover:scale-105'
                                sizes='100vh'
                                unoptimized
                            />
                        </div>
                    </button>
                ))}
            </div>

            {index !== null && (
                <div 
                    className='fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4'
                    onClick={close}
                    >

                    <button
                        onClick= {(e) => { e.stopPropagation(); prevPhoto(); }}
                        className='absolute left-4 rounded-full bg-white/20 px-4 py-2 text-white'
                        aria-label="Previous"
                    >
                        ‹
                    </button>
                    <div
                        className='relative h-[80vh] w-full max-w-5xl'
                        onClick={(e) => { e.stopPropagation() }}
                    >
                        <Image
                            src={`/api/image/${photos[index].drive_file_id}`}
                            alt=""
                            fill
                            className='object-contain'
                            sizes='100vh'
                            unoptimized
                        />
                    </div>
                    <button
                        onClick= {(e) => { e.stopPropagation(); nextPhoto(); }}
                        className='absolute right-4 rounded-full bg-white/20 px-4 py-2 text-white'
                        aria-label="Next"
                    >
                        ›    
                    </button>
                    <button
                        onClick= { (e) => {e.stopPropagation(); close(); }}
                        className='absolute right-4 top-4 rounded-full bg-white/20 px-4 py-2 text-white'
                        aria-label='Close'
                    >✕</button>

                </div>
            )}
        </>
    );
}