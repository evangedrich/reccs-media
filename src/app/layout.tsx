import type { Metadata } from "next";
import { juliaMonoCore, juliaMonoFull, notoMalayalam, miSansTibetan, notoCanadian, notoArabic, notoTamil, notoTelugu, notoEthiopic, notoDevanagari, ingeoTifinagh, notoBamum, notoThai, notoKhmer, notoBalinese, notoBengali, notoCherokee, notoKorean, notoMongolian, avoiuli } from "./fonts/fonts";
import "./globals.css";

// Every conditional script font's CSS variable is registered once on <html>, so its
// @font-face + `--font-*` variable exist site-wide. checkFont() returns utility
// classes (globals.css) that read these; the woff2 files stay lazy (preload: false).
const scriptFontVars = [notoMalayalam, miSansTibetan, notoCanadian, notoArabic, notoTamil, notoTelugu, notoEthiopic, notoDevanagari, ingeoTifinagh, notoBamum, notoThai, notoKhmer, notoBalinese, notoBengali, notoCherokee, notoKorean, notoMongolian, avoiuli]
  .map((f) => f.variable)
  .join(" ");

// Body-font stack. The preloaded core layer renders everything that can appear before an
// entry title does; the unpreloaded full subset behind it covers the rest and is fetched
// only when a character outside the core's unicode-range is laid out (see fonts.ts).
// Generic monospace then sans-serif are the universal OS safety net.
//
// The full 1 MB JuliaMono is deliberately NOT in this stack — because it carries no
// unicode-range, listing it made the browser download the whole 1 MB weight just to
// discover it lacks a foreign glyph (e.g. ﷺ, ＋, CJK titles) before falling through to a
// system font. Both subsets are regenerated from all source text on every deploy, so
// together they always cover what JuliaMono can render; anything it can't now falls
// straight to the OS.
const juliaMonoStack =
  `${juliaMonoCore.style.fontFamily}, ${juliaMonoFull.style.fontFamily}, monospace, sans-serif`;
import Header from "@/app/components/header";
import Footer from "@/app/components/footer";
import { ViewProvider } from "@/app/lib/viewContext";

export const metadata: Metadata = {
	title: {
    template: "%s - Reccs",
    default: "Reccs",
  },
	description: "A geoscheme-based media library",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	// juliaMonoFull.variable registers --font-julia-full for the .font-julia-full warm
	// class in globals.css; the body stack reaches the same family through
	// --font-julia-mono, set below.
	return (
		<html lang="en" className={`${scriptFontVars} ${juliaMonoFull.variable}`} style={{ '--font-julia-mono': juliaMonoStack } as React.CSSProperties}>
			<body className="antialiased flex flex-col min-h-screen">
				<ViewProvider>
					<Header />
					<main className="flex-grow mb-[-2px] flex flex-col">
						{children}
					</main>
					<Footer />
				</ViewProvider>
			</body>
		</html>
	);
}
