'use client';

import { PDFViewer, type ViewerConfig } from '@embedpdf/viewer-react';

const config: ViewerConfig = {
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
        .remove('menu:download', {from: 'document'})
}

export default function PaperViewer ({ className, fileId, title }: { className:string, fileId: string, title: string }) {
    
    // const srcFile = `/api/paper/${ encodeURIComponent(fileId) }`
    console.log(fileId)
    return (
        <div className={className}>
            <PDFViewer 
                src={fileId} 
                {...config}
                style={{ height: "100vh", width: "80vh"}}
            />
            <span className="sr-only"> {title} (opens in a new tab) </span>
        </div>
    )
};