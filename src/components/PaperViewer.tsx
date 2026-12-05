'use client';

import { PDFViewer } from '@embedpdf/react-pdf-viewer'

export default function PaperViewer ({ style, fileId, title }: { style:string, fileId: string, title: string }) {

    const srcFile = `/api/paper/${ encodeURIComponent(fileId) }`
    return (
        <>
            <PDFViewer
                className={style}
                config={{
                    src: srcFile,
                    disabledCategories: ['annotation', 'print', 'export'],
                }}
            />
            <span className="sr-only"> {title} (opens in a new tab) </span>
        </>
    )
};