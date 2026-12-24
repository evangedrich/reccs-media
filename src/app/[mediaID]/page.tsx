import { getReccById } from "@/app/lib/reccs";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import Image from "next/image";
import { notoEmoji } from "../fonts/fonts";
import { fullScriptFontVars } from "../fonts/fontsFull";
import StickyTitleBar from "../components/stickyTitleBar";
import MediaContent from "../components/mediaContent";
import { getTitle, getByline, isMongol } from "../functions/text";
import { posterUrl } from "../lib/images";
import { subregions } from "../lib/subregions";
import { checkFont, LATIN_SCRIPT_FONTS } from "../functions/text";

export async function generateMetadata(
    { params }: { params: Promise<{ mediaID: string }> }
): Promise<Metadata> {
    const { mediaID } = await params;
    const entry = await getReccById(mediaID);
    if (!entry) return {};
    return {
        title: getTitle(entry),
    };
}

const groupIcons: { people: string, language: string, location: string, country: string, religion: string, } = {
    people: "👥",
    language: "🗣︎",
    location: "📍",
    country: "🌐",
    religion: "✨",
};

export default async function DetailPage({ params }: { params: Promise<{ mediaID: string }> }) {
    const { mediaID } = await params;
    const entry = await getReccById(mediaID);
    if (!entry) notFound();
    const title = getTitle(entry);
    const titleFont = checkFont(title, entry.group?.language);
    // A LATIN_SCRIPT_FONTS title is stored as its romanization, so show that plainly too.
    const transliteration = getTitle(entry,"transliteration") ?? (LATIN_SCRIPT_FONTS[entry.group.language] ? title : undefined);
    const translation = getTitle(entry,"translation");
    const byline = getByline(entry);
    const sortedGroup = entry?.group.people ? { people: entry?.group.people, ...entry?.group } : entry?.group;
    return (
        // `fullScriptFontVars` registers the whole-font `--font-*-full` variables for this
        // route only. Nothing downloads until an element inside carries `excerpt-scope`
        // (globals.css), which rebinds the `.font-<script>` classes onto them — the
        // original-language excerpt in MediaContent does. The title below keeps the subset.
        <div className={`${fullScriptFontVars} w-full h-full flex flex-wrap border-b-2 grow-1`}>
            <div className="basis-full sm:basis-1/3 px-4 pt-4 sm:pb-4 sm:border-r-2 border-solid border-[var(--color-front)] flex flex-col items-end">
                <Image src={posterUrl(entry!.id)} alt="Media Image" width="300" height="400" className="w-full sm:w-[300px] h-auto sm:sticky sm:top-[calc(var(--header-h)+1rem)] transition-[top] aspect-3/4 bg-[var(--color-mid)]" priority unoptimized />
            </div>
            <div className="basis-full sm:basis-2/3 min-w-0">
                <StickyTitleBar title={title} titleFont={titleFont}>
                    <div className="p-4 border-b-2 border-solid border-[var(--color-front)]">
                        <h1 className={`sm:text-6xl text-4xl font-black leading-none hyphens-auto break-words mb-2 max-w-[800px] ${isMongol(title) ? "[writing-mode:vertical-rl] h-fit" : ""}`} lang="en">
                            {isMongol(title) ? title.split(/[^\S\u00A0\u202F]+/).toReversed().map((w: string, i: number) => <span key={i} className={`block ${titleFont}`}>{w}</span>) : <span className={`${titleFont}`}>{title}</span>}
                        </h1>
                        <h2 className={`${(transliteration || translation) ? "" : "hidden"} leading-none text-2xl mb-4 max-w-[800px] opacity-50`}>
                            {(transliteration && translation)
                            ? <span>{`${transliteration} (${translation})`}</span>
                            : (transliteration || translation)
                            ? <span>{translation ? translation : transliteration}</span>
                            : <></>}
                        </h2>
                        <h2 className={`${(byline) ? "" : "hidden"} leading-none text-xl mb-4`}>{byline}</h2>
                        <ul className="sm:flex gap-x-6 gap-y-1 flex-wrap">
                            {(Object.keys(sortedGroup ?? {}) as Array<keyof typeof groupIcons>).map(key => (
                                <li key={`${key}Text`}>
                                    <span className={`${notoEmoji.className} ${key==="location" ? "sm:mr-0" : ""} mr-1 font-bold cursor-default`} title={key.charAt(0).toUpperCase()+key.slice(1)}>{groupIcons[key]}</span>
                                    {sortedGroup[key as keyof typeof entry.group]}
                                </li>
                            ))}
                            <li>
                                <span className={`${notoEmoji.className} mr-1 font-bold cursor-default`} title="Region">{groupIcons.country}</span>
                                {subregions.find(subr => subr.id===mediaID.slice(0,4))?.name.replace(" North ", " N ").replace(" South ", " S ").replace(" Southeast ", " SE ")}
                            </li>
                        </ul>
                    </div>
                </StickyTitleBar>
                <MediaContent entry={entry} />
            </div>
        </div>
    )
}
