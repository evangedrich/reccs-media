"use client";

import { useState, useEffect, useRef, Suspense, Dispatch, SetStateAction } from "react";
import dynamic from "next/dynamic";
import Map, { HoverMap } from "@/app/components/map";
import { subregions } from "@/app/lib/subregions";
import type { ReccLite } from "../types/recc";
import { collections } from "../lib/collections";
import { getTitle, preParse, checkFont } from "../functions/text";
import styles from '@/app/ui/main.module.css';
import Link from "next/link";
import Image from "next/image";
import LoadingIcon from "./loading";
import FontWarmer from "./fontWarmer";

// Client-only: keeps three.js/drei out of the server bundle so an on-demand
// (cache-miss) render of the home page stays inside the Worker's limits.
const Globe = dynamic(() => import("@/app/components/globe"), {
	ssr: false,
	loading: () => <LoadingIcon />,
});
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useView } from "@/app/lib/viewContext";
import { posterUrl } from "../lib/images";
import SubrInfoWindow from "./subrInfoWindow";

// `useSearchParams` opts its whole Suspense boundary out of prerendering, so keeping it
// here would leave the home page's HTML empty where the geoscheme belongs: the map, the
// globe's circle and the space they occupy would all arrive at hydration, shoving the
// copy below down the page. Isolated in its own boundary, only this (renderless) bit is
// skipped at build time and the geoscheme itself ships in the HTML.
function SubrParams({ currSubr, setCurrSubr }: { currSubr: string, setCurrSubr: Dispatch<SetStateAction<string>> }) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    // The prerender can't know ?subr=, so the selection is adopted from the URL once on
    // mount; writing back has to wait for that, or it would strip the param first.
    const [adopted,setAdopted] = useState(false);

    useEffect(() => {
        const fromUrl = searchParams.get("subr");
        if (fromUrl) setCurrSubr(fromUrl);
        setAdopted(true);
    }, []);

    useEffect(() => {
        if (!adopted) return;
        const params = new URLSearchParams(searchParams.toString());
        if (currSubr === "X") {
            params.delete("subr");
        } else {
            params.set("subr", currSubr);
        }
        const qs = params.toString();
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }, [currSubr, adopted]);

    return null;
}

export default function Geoscheme({ reccs }: { reccs: ReccLite[] }) {
    const { showGlobe } = useView();
    const [currSubr,setCurrSubr] = useState<string>("X");
    const [hovered,setHovered] = useState<string>("");
    const entriesRef = useRef<HTMLDivElement>(null);
    const hoveredSubr = subregions.find(subr => subr.id===hovered)?.name;

    // three.js + R3F + drei is ~305KB gzipped, and a mounted <Canvas> goes on rendering at
    // 60fps even while `display:none` — so the globe is mounted only while it is the view
    // actually on screen, never merely present in the DOM. Desktop's default (the 2D map)
    // pays for neither. Which of the two is on screen is a media query, not a class: the
    // pair swap at `sm` with showGlobe. Stays `null` until the effect runs, since the
    // prerender can't know the viewport — the circle around it is server-rendered either
    // way, so nothing shifts when the canvas arrives.
    const [narrow,setNarrow] = useState<boolean|null>(null);
    useEffect(() => {
        const mq = window.matchMedia("(min-width: 40rem)");   // tailwind's `sm`
        const apply = () => setNarrow(!mq.matches);
        apply();
        mq.addEventListener("change", apply);
        return () => mq.removeEventListener("change", apply);
    }, []);
    const globeOnScreen = narrow !== null && (showGlobe ? !narrow : narrow);

    const entries = reccs.filter(itm => itm.id.startsWith(currSubr));

    return (
        <div>
            <Suspense fallback={null}><SubrParams currSubr={currSubr} setCurrSubr={setCurrSubr} /></Suspense>
            <FontWarmer reccs={reccs} />
            <div className={`${showGlobe ? "hidden max-sm:block max-sm:w-full max-sm:aspect-2/1" : "max-sm:hidden"} relative border-b-2 p-4`}>
				<div className="relative max-w-[900px] mx-auto">
					<div className=""><Map /></div>
					<div className={`${styles.hoverMap} absolute top-0 left-0 w-full`}>
                        <HoverMap currSubr={currSubr} setCurrSubr={setCurrSubr} setHovered={setHovered} />
                    </div>
                    <SubrInfoWindow currSubr={currSubr} setCurrSubr={setCurrSubr} hoveredSubr={hoveredSubr} />
				</div>
			</div>
            <div className={`${showGlobe ? "max-sm:hidden" : "hidden max-sm:block max-sm:w-full max-sm:aspect-square"} p-4 border-b-2`}>
				<div className="relative max-w-[450px] mx-auto">
                    <div className="relative border-2 rounded-full aspect-square w-full overflow-hidden">
                        {globeOnScreen ? <Globe currSubr={currSubr} setCurrSubr={setCurrSubr} setHovered={setHovered} hovered={hovered} /> : null}
                    </div>
                    <SubrInfoWindow currSubr={currSubr} setCurrSubr={setCurrSubr} hoveredSubr={hoveredSubr} />
                </div>
                
			</div>
            <div className="relative sm:hidden flex justify-center border-b-2 p-1">
                <h1 className={`${currSubr==="X"?"italic font-light":"font-extrabold"}`}>{currSubr==="X" ? "select region above" : subregions.find(subr => subr.id===currSubr)?.name}</h1>
                <div className={`${currSubr==="X"?"hidden":""} absolute right-0 top-0 h-full aspect-square flex items-center justify-center border-l-2`} onClick={() => setCurrSubr("X")}>Ｘ</div>
            </div>
            <div ref={entriesRef} className={`border-b-2 mt-[-2px] overflow-x-auto no-scrollbar overflow-y-hidden ${currSubr==="X"?"max-h-0":"max-h-[221px]"} transition-[max-height]`}>
                <div className="flex w-max mx-auto">{entries.map((entry,i) => (
                    <Link 
                        key={`card_${entry.id}`} 
                        href={`/${entry.id}`}
                        // Widths track the borders toggled here so every card's inner width (and so its
                        // poster, and its 12px padding either side) comes out identical: the first
                        // card's extra border-l adds 2px, the borderless last card on mobile sheds 2px.
                        className={`shrink-0 flex flex-col gap-1 p-3 ${i<entries.length-1 ? "border-r-2" : "sm:border-r-2"} ${i===0 ? "border-l-2 ml-[-2px]" : ""} ${
                            i===0 && i<entries.length-1 ? "w-[calc(7.7rem+2px)] sm:w-[calc(9rem+2px)]"
                            : i===0 ? "w-[7.7rem] sm:w-[calc(9rem+2px)]"
                            : i===entries.length-1 ? "w-[calc(7.7rem-2px)] sm:w-[9rem]"
                            : "w-[7.7rem] sm:w-[9rem]"} hover:bg-[var(--color-mid)] active:opacity-85 group`}
                    >
                        <div className="relative bg-[var(--color-mid)] group-hover:opacity-90 aspect-3/4">
                            <Image src={posterUrl(entry.id)} alt="Media Image" width="300" height="400" className="w-full h-full" unoptimized />
                            <div className="absolute top-0 left-0 w-full h-full -z-10 flex items-center justify-center"><LoadingIcon /></div>
                        </div>
                        <h2 className="uppercase text-[0.55rem] leading-none mt-1 opacity-50 font-bold">{collections.find(coll => coll.id===entry.id.slice(4,7))?.shortName}</h2>
                        <h1 className="text-xs font-semibold truncate mt-[-0.25rem] leading-[1.5rem] h-[1.75rem] mb-[-0.75rem]"><span className={`${checkFont(getTitle(entry), entry.group?.language)}`}>{getTitle(entry)}</span></h1>
                    </Link>
                ))}</div>
            </div>
            <div className={`${currSubr==="X" ? "hidden" : ""} sm:hidden border-b-2 p-4`}>
                <p className="max-w-[800px] mx-auto text-sm">{subregions.find(subr => subr.id===currSubr)?.description ?? ""}</p>
            </div>
        </div>
    )
}