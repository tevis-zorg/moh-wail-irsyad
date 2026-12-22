import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAlbumBySlug } from '../../../../lib/portfolio/performances';
import { AlbumLightbox } from './Album-Lightbox';

export const dynamic = "force-dynamic";

export default async function AlbumPage({
    params,
}: {
    params : Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const { album, photos, error } = await getAlbumBySlug(slug);

    if (error) {
        // if (photos.length === 0) {
        //     return (
        //         <main className='container mx-auto px-4 py-12'>
        //             <p className='text-amber-400'>There's no photo for this performance yet.</p>
        //         </main>
        //     )
        // }
        console.log(photos.length)
        return (
            <main className='container mx-auto px-4 py-12'>
                <Link href="/#gallery" className=' mb-8 text-md font-bold text-gray-600 transition duration-300 hover:border-2 hover:bg-portfolio-background hover:text-cyan-400'>
                ← Back to Gallery
                </Link>
                <p className='text-red-600'>Unable to load this performance</p>
            </main>
        )
    }
    if (!album) notFound();

    return (
        <main className='container mx-auto px-4 py-12'>
            <Link href="/#gallery" className='mb-8 text-md font-bold text-gray-600 transition duration-300 hover:border-2 hover:bg-portfolio-background hover:text-cyan-400'>
                ← Back to gallery
            </Link>
            <h1 className='mt-3 text-3xl font-bold'>{album.title}</h1>
            <div className='mb-8 text-gray-600'>
                {album.event_name}
                <AlbumLightbox photos={photos}/>
                <p>
                {album.year ? ` . ${album.year}`: ""} . {album.photoCount} Photos
                </p>
            </div>
        </main>
    )
}