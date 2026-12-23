'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { PDFViewer, type ViewerConfig } from '@embedpdf/viewer-react';


export default function PaperViewer ({ className, fileId, title }: { className:string, fileId: string, title: string }) {
    
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [blobUrl, setBlobUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const config = useMemo <ViewerConfig> (
        () => ({
            features: {
                'documents.download': false,
                'documents.print': false,
                'annotations.text': false,
                'annotations.drawing': false,
                'signatures.signing': false,
                'attachments.adding' : false,
                'pages' : false,
            },
            commands: [
                { id: 'acme:chapters', label: 'Chapters', icon: 'book', menu: 'chapters' },
                { id: 'acme:origins', label: 'Origins', run: ({ get }) => get('stage').goToPage(1) },
                { id: 'acme:timeline', label: 'Timeline', run: ({ get }) => get('stage').goToPage(2) },
                { id: 'acme:workflows', label: 'Workflows', run: ({ get }) => get('stage').goToPage(3) },
                { id: 'acme:cover', label: 'Back to the cover', run: ({ get }) => get('stage').goToPage(0) },
            ],
            layout: (layout) => 
                layout
                .addMenu(
                    'chapters',
                    [
                        ['acme:origins', 'acme:timeline', 'acme:workflows'],
                        ['acme:cover']
                    ]
                )
                .add('acme:chapters', {to: 'main', section: 'end'})
                .add('view:fullscreen', {to: 'document'})
        }),
        [fileId]
    );

    useEffect ( () => {
        const controller = new AbortController();
        let objectUrl: string | null = null;

        setError(null);
        setBlobUrl(null);

        fetch(
            fileId,
            { signal: controller.signal }
        )
        .then((response) => {
            if (!response.ok) throw new Error(`Failed to load PDF (${response.status})`)
            return response.blob();
        })
        .then((blob) => {
            objectUrl = URL.createObjectURL(blob);
            setBlobUrl(objectUrl);
        })
        .catch((err: unknown) => {
            if ((err as { name?: string })?.name !== "AbortError") {
                setError(err instanceof Error ? err.message : "Unable to render PDF")
            }
        });

        return () => {
            controller.abort();
            if (objectUrl) URL.revokeObjectURL(objectUrl)
        };
    }, [fileId]);

    if (error) return <div>{error}</div>
    if (!config) return <div>Loading file...</div>

    console.log(fileId)
    return (
        <div 
            className={className}
            ref={containerRef}
        >
            <PDFViewer 
                src={fileId}
                {...config}
                style={{ height: "100vh", width: "80vh"}}
            />
            <span className="sr-only"> {title} (opens in a new tab) </span>
        </div>
    )
};