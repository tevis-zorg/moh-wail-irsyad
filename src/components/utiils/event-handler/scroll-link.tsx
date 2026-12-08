'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MouseEvent, ReactNode } from 'react';

type ScrollProps = {
    href: string,
    className?: string,
    children: ReactNode,
    onNavigate?: () => void,
}

// function scrollToId ( id:string, attempt=0 ) {
//     const el = document.getElementById(id);

//     if(el) {
//         el.scrollIntoView({ behavior: 'smooth', block: 'start'})
//         return;
//     }
//     if (attempt < 20) {
//         requestAnimationFrame(() => scrollToId(id, attempt + 1))
//     }
// }

const HEADER_OFFSET = 80;

function scrollToElement(el: HTMLElement, hash: string) {
  window.scrollTo({
    top: el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET,
    behavior: 'smooth',
  });
  window.history.replaceState(null, '', `#${hash}`);
}

export default function ScrollLink ({ href, className, children, onNavigate }: ScrollProps) {
    const pathname = usePathname();

    const hashIndex = href.indexOf('#');
    const targetPath = hashIndex >= 0 ? href.slice(0, hashIndex) : href;
    const hash = hashIndex >= 0 ? href.slice(0,hashIndex) : null;

    const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
        onNavigate();
        if(!hash) return; // plain link - let next.js navigate

        const el = document.getElementById(hash);
        if(el) {
            e.preventDefault();
            requestAnimationFrame(() => scrollToElement(el, hash));
            return;
        }

        const isSamePage = !targetPath || targetPath === pathname;      
        console.log('[ScrollLink] click', { href, hash,targetPath, pathname, isSamePage, windowPathName:window.location.pathname})

        if(isSamePage) {
            e.preventDefault();
            let tries = 0;
            const tick = () => {
                const t = document.getElementById(hash);
                if(t) return scrollToElement(t, hash);
                if(++tries < 15) requestAnimationFrame(tick)
            };

            requestAnimationFrame(tick);
            
            // console.log('[ScrollLink] scrolling to', { href, hash, pathname})
            // scrollToId(hash);
            // window.history.replaceState(null, '', `#${hash}`)
        }

        // onNavigate?.();
    };

    return (
        <Link href={href} className={className} onClick={handleClick}>
            {children}
        </Link>
    )
}