import { getPublishedAlbums } from "../../../lib/portfolio/performances";
import { GalleryClient } from "./gallery-client";

export const dynamic = 'force-dynamic';

export default async function GalleryPage () {
    const {albums, error} = await getPublishedAlbums();

    console.log(await getPublishedAlbums());

    if (error) {
        <main className="container mx-auto px-4 py-12">
            <p className="text-red-600">Unable to load gallery right now</p>
        </main>
    }

    return (
        <main className="container mx-auto px-4 py-12">
            <h1 className="mb-8 text-3xl font-bold">Gallery</h1>
            <GalleryClient albums={albums}/>
        </main>
    )
}

