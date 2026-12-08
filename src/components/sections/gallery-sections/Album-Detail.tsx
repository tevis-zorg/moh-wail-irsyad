import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAlbumBySlug } from '../../../lib/portfolio/performances';
import { AlbumLightbox } from '../../../app/(public)/gallery/[slug]/Album-Lightbox';

export const dynamic = "force-dynamic";

export default async function AlbumPage({
    params,
}: {
    params : Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const { album, photos, error } = await getAlbumBySlug(slug);

    console.log(album.title);

    if (photos.length === 0) {
        // if (photos.length === 0) {
        //     return (
        //         <main className='container mx-auto px-4 py-12'>
        //             <p className='text-amber-400'>There's no photo for this performance yet.</p>
        //         </main>
        //     )
        // }
        return (
            <main className='container mx-auto px-4 py-12'>
                <p className='text-red-600'>Unable to load this performance</p>
            </main>
        )
    }
    if (!album) notFound();

    return (
        <main className='container mx-auto px-4 py-12'>
            <Link href="/#gallery" className='text-sm text-gray-600 hover:underline'>
                ← Back to gallery
            </Link>
            <h1 className='mt-3 text-3xl font-bold'>{album.title}</h1>
            <p className='mb-8 text-gray-600'>
                {album.event_name}
                {album.year ? ` . ${album.year}`: ""} . {album.photoCount} Photos
                <AlbumLightbox
                    photos={photos}
                />
            </p>
        </main>
    )
}