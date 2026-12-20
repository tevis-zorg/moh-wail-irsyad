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
}

export default function PaperViewer ({ style, fileId, title }: { style:string, fileId: string, title: string }) {
    
    // const srcFile = `/api/paper/${ encodeURIComponent(fileId) }`
    console.log(fileId)
    return (
        <div>
            <PDFViewer src={fileId} {...config} className={style}/>
            <h3>Is it functioning?</h3>
            <span className="sr-only"> {title} (opens in a new tab) </span>
        </div>
    )
};