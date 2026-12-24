'use client';

import { useEffect, useRef, useState } from "react";

const externalLinkClass = "text-[var(--color-highlight)] underline";

const platformName = (url: string): string => {
    if (url.includes("kanopy")) return "Kanopy";
    if (url.includes("netflix")) return "Netflix";
    if (url.includes("tv.apple")) return "Apple TV";
    if (url.includes("amazon")) return "Amazon Prime";
    if (url.includes("youtu.be")) return "Youtube";
    if (url.includes("klassiki")) return "Klassiki";
    if (url.includes("max")) return "HBO Max";
    if (url.includes("tubitv")) return "Tubi";
    if (url.includes("vimeo")) return "Vimeo";
    if (url.includes("archive")) return "Internet Archive";
    if (url.includes("hoopla")) return "Hoopla";
    if (url.includes("fawesome")) return "Fawesome";
    if (url.includes("mubi")) return "MUBI";
    if (url.includes("hulu")) return "Hulu";
    if (url.includes("criterion")) return "Criterion";
    if (url.includes("fandango")) return "Fandango";
    if (url.includes("vudu")) return "Vudu";
    if (url.includes("roku")) return "Roku";
    if (url.includes("pluto")) return "Pluto TV";
    if (url.includes("paramount")) return "Paramount+";
    if (url.includes("plex.tv")) return "Plex";
    return url;
};

export function PrepWatch({ watch }: { watch: string | string[] | undefined }) {
    if (!watch || (Array.isArray(watch) && watch.length === 0)) {
        return <div>This movie is not currently streaming.</div>;
    }
    const urls = Array.isArray(watch) ? watch : [watch];
    const hasKanopy = urls.some(u => u.includes("kanopy"));
    return (
        <div>
            This movie is available to watch on{" "}
            {urls.map((url, i) => (
                <span key={`wtw${i}`}>
                    <a href={url} target="_blank" rel="noreferrer" className={externalLinkClass}>{platformName(url)}</a>
                    {i < urls.length - 2 ? ", " : i === urls.length - 2 ? (urls.length > 2 ? ", and " : " and ") : ""}
                </span>
            ))}
            .{hasKanopy && <> To access Kanopy, check with your local public library.</>}
        </div>
    );
}

const getEmbed = (url: string): React.ReactNode => {
    if (!url || url.length === 0) return <>No media found.</>;
    if (url.substring(8, 16) === "youtu.be") {
        const key = url.substring(17);
        const params = url.includes("?")
            ? "&cc_lang_pref=en&cc_load_policy=1&playsinline=0"
            : "?cc_lang_pref=en&cc_load_policy=1&playsinline=0";
        return (
            <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${key}${params}`}
                title="Video player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
            />
        );
    }
    if (url.includes("vimeo")) {
        const key = url.slice(-8);
        return (
            <iframe
                className="w-full h-full"
                src={`https://player.vimeo.com/video/${key}?badge=0&autopause=0&player_id=0&app_id=58479`}
                allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
            />
        );
    }
    if (url.substring(8, 14) === "aparat") {
        const key = url.substring(21);
        return (
            <iframe
                className="w-full h-full"
                src={`https://www.aparat.com/video/video/embed/videohash/${key}/vt/frame`}
                allowFullScreen
            />
        );
    }
    if (url.substring(12, 16) === "ictv") {
        return (
            <div className="w-full h-full flex items-center justify-center">
                This video is from ICTV Australia; click&nbsp;
                <a href={url} target="_blank" rel="noreferrer" className={externalLinkClass}>here</a>
                &nbsp;to watch.
            </div>
        );
    }
    if (url.substring(12, 17) === "isuma") {
        const key = url.substring(26);
        return (
            <iframe
                className="w-full h-full"
                src={`http://www.isuma.tv/node/${key}?isuma5embed`}
                allowFullScreen
            />
        );
    }
    if (url.includes("archive.org")) {
        const key = url.substring(28);
        return (
            <iframe
                className="w-full h-full"
                src={`https://archive.org/embed/${key}`}
                allowFullScreen
            />
        );
    }
    return (
        <>
            This media cannot be embedded; click{" "}
            <a href={url} target="_blank" rel="noreferrer" className={externalLinkClass}>here</a>{" "}
            to view.
        </>
    );
};

export function PrepVideo({ vid }: { vid: string | string[] }) {
    const seriesRef = useRef<HTMLDivElement>(null);
    const urls = Array.isArray(vid) ? vid : [vid];
    const currIndexRef = useRef(0);
    const [edges, setEdges] = useState<{ atStart: boolean; atEnd: boolean }>({ atStart: true, atEnd: false });

    // Indices we've scrolled away from that still need their video stopped.
    const pendingStopRef = useRef<Set<number>>(new Set());
    const settleTimerRef = useRef<number | null>(null);

    // Reloading an iframe is main-thread work heavy enough to stutter the
    // in-flight smooth scroll, so it waits until scrolling has settled.
    const stopPending = () => {
        const el = seriesRef.current;
        if (!el) return;
        const iframes = el.querySelectorAll("iframe");
        for (const i of pendingStopRef.current) {
            const frame = iframes[i];
            if (!frame || i === currIndexRef.current) continue;
            // Assigning to iframe.src navigates the frame with *push* semantics,
            // which appends an entry to the top-level session history and makes
            // the browser Back button appear to do nothing. location.replace()
            // does the same navigation with replace semantics; it is one of the
            // few Location members callable across origins, so it works on the
            // YouTube/Vimeo/etc. frames.
            try {
                frame.contentWindow?.location.replace(frame.src);
            } catch {
                frame.src = frame.src;
            }
        }
        pendingStopRef.current.clear();
    };
    // Re-armed on every scroll event, so it only fires once scrolling stops.
    const armSettle = () => {
        if (pendingStopRef.current.size === 0) return;
        if (settleTimerRef.current !== null) clearTimeout(settleTimerRef.current);
        settleTimerRef.current = window.setTimeout(() => {
            settleTimerRef.current = null;
            stopPending();
        }, 150);
    };

    const measure = () => {
        const el = seriesRef.current;
        if (!el) return;
        const atStart = el.scrollLeft <= 0;
        const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
        // Keep the same object when nothing changed; this runs on every scroll
        // event, and a fresh object would re-render on every animation frame.
        setEdges(prev => (prev.atStart === atStart && prev.atEnd === atEnd ? prev : { atStart, atEnd }));
        const entryWidth = (el.querySelector<HTMLElement>(":scope > div")?.offsetWidth ?? el.clientWidth);
        if (entryWidth > 0) {
            const count = el.querySelectorAll("iframe").length;
            const newIndex = Math.max(0, Math.min(count - 1, Math.round(el.scrollLeft / entryWidth)));
            if (newIndex !== currIndexRef.current) {
                pendingStopRef.current.add(currIndexRef.current);
                currIndexRef.current = newIndex;
            }
        }
        armSettle();
    };
    const scroll = (dir: -1 | 1) => {
        const el = seriesRef.current;
        if (!el) return;
        const step = (el.querySelector<HTMLElement>(":scope > div")?.offsetWidth ?? el.clientWidth);
        el.scrollBy({ left: dir * step, behavior: "smooth" });
    };
    useEffect(() => {
        measure();
        const el = seriesRef.current;
        if (!el) return;
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        return () => {
            ro.disconnect();
            if (settleTimerRef.current !== null) clearTimeout(settleTimerRef.current);
        };
    }, [urls.length]);

    // Embeds are keyed by URL. Switching tabs (media/trailer/excerpt) re-renders this same
    // component, and without a key React would keep the iframe and just change its src —
    // a push navigation, the same Back-button trap stopPending() avoids. A newly mounted
    // iframe's first load adds no history entry.
    if (urls.length === 1) {
        return <div key={urls[0]} className="w-full aspect-video border-2 bg-[var(--color-mid)] rounded-2xl overflow-hidden">{getEmbed(urls[0])}</div>;
    }

    return (
        <div className="relative border-2 bg-[var(--color-mid)] rounded-2xl overflow-hidden">
            <div
                ref={seriesRef}
                onScroll={measure}
                className="flex overflow-x-scroll no-scrollbar snap-x snap-mandatory scroll-smooth"
            >
                {urls.map((url, i) => (
                    <div
                        key={`${i}:${url}`}
                        className="flex-shrink-0 w-full aspect-video snap-start"
                    >
                        {getEmbed(url)}
                    </div>
                ))}
            </div>
            {!edges.atStart && (
                <button
                    onClick={() => scroll(-1)}
                    aria-label="Previous video"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 text-xl flex items-center justify-center bg-[var(--color-back)] border-2 border-l-0 border-[var(--color-front)] cursor-pointer active:opacity-85 z-10"
                >
                    <span className="w-full h-full hover:bg-[var(--color-mid)] flex items-center justify-center">&lt;</span>
                </button>
            )}
            {!edges.atEnd && (
                <button
                    onClick={() => scroll(1)}
                    aria-label="Next video"
                    className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 text-xl flex items-center justify-center bg-[var(--color-back)] border-2 border-r-0 border-[var(--color-front)] cursor-pointer active:opacity-85 z-10"
                >
                    <span className="w-full h-full hover:bg-[var(--color-mid)] flex items-center justify-center">&gt;</span>
                </button>
            )}
        </div>
    );
}

