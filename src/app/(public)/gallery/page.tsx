import { getPublishedAlbums } from "../../../lib/portfolio/performances";
import { GalleryClient } from "./Gallery-Client";
import Link from "next/link";

export const dynamic = 'force-dynamic';

export default async function GalleryPage () {
    const {albums, error} = await getPublishedAlbums();

    if (error) {
        <main className="container mx-auto px-4 py-12">
            <p className="text-red-600">Unable to load gallery right now</p>
        </main>
    }

    return (
        <main className="container mx-auto px-4 py-12">
            <Link href="/" className=' mb-8 text-md font-bold text-gray-600 transition duration-300 hover:border-2 hover:bg-portfolio-background hover:text-cyan-400'>
                ← Back to Home
            </Link>
            <h1 className="mb-8 text-3xl font-bold">Gallery</h1>
            <GalleryClient albums={albums}/>
        </main>
    )
}