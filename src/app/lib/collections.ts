export const categories: string[] = [
    "literature", "cinema", "theatre", "systems"
];

export const collections: { id: string, name: string, shortName: string, type: string, header: string, info?: string, links?: string[] }[] = [
    {
        id: "MTN",
        name: "Modern Traditional Novels",
        shortName: "Novel",
        type: "literature",
        header: "What is a Modern Traditional Novel?",
        info: `This collection is made up of written, book-length narratives that preserve aspects of traditional culture alongside modern colonial influence. The novel format¹ provides a concise and enjoyable frame within which these stories can be told—sometimes autobiographical, sometimes fictionalized, sometimes invented entirely, but always tied to the realities of human experience within the world’s various ecologies.\n\nA United States-er’s media diet consists primarily of Euro-American news, TV, film, books, and articles dealing with topics suited to current sensibilities, and any international (i.e. foreign, i.e. not mine, unlike the redwood forests that do belong to me and not to the Amah Mutsun or Muwekma Ohlone or Yurok peoples) perspective that may exist is typically filled out by Western European works in translation, along with imports from U.S. allies like Japan and South Korea in East Asia for the open-minded. Even when one encounters media from outside these high-traffic channels, a colonial perspective (e.g. light-skinned Spanish actors in a Mexican telenovela) prevails. International geopolitical alliances, dictated by economic utility and reinforced by foreign policy, carve the paths by which information reaches us and resultantly define the boundaries of our worldview.\n\nSo, the UN geoscheme-derived sorting method is one attempt at a mechanism for circumventing the external and internal impediments to broad artistic exposure as a member of humanity, and the *Modern Traditional Novels* collection can serve as an entrant proof of concept. Every book on this list provides a wealth of perspective, both in some way characteristic of the region from which it hails and comprehensive in its range of experience, presented in an approachable narrative format. Seriously, every one of these books is so good.`
    },
    {
        id: "STP",
        name: "Stirring Poetry",
        shortName: "Poetry",
        type: "literature",
        header: "Stirring Poetry is a feeling.",
        info: "Simply through the act of reading, and while doing so paying attention, these poems quite literally cause something within me to tremble with recognition. That\’s the basic qualification for inclusion in this collection of *Stirring Poetry*, and though admittedly very subjective, my response finds some solidarity in the generations of people who have celebrated these works as the pinnacle of literary craft, sustained them across centuries of oral tradition, and counted on them for support in times of need, abundance, and normalcy.\n\nIn selecting translations, where multiple were available, I prioritized the use of clear, contemporary English that sought foremost to convey the semantic content of the originals, eschewing archaic language, forced rhyme schemes, and other techniques of affect that contribute little to the meaning of the text. The image accompanying each entry was selected to visually parallel aspects of the poetry (e.g. a contemporaneous depiction of the poet or performers; architectural styles amongst which the poetry would have originally been performed; traditional or historical artwork from the same culture in cases where the poetry is traditional or historical, and portraiture with clear foreign influence in cases to the contrary)."
    },
    {
        id: "CFF",
        name: "Cultural Feature Films",
        shortName: "Feature Film",
        type: "cinema",
        header: "What is a Cultural Feature Film?",
        info: "Unlike world cinema, a category defined by such works’ global distribution and corresponding international appeal, these *Cultural Feature Films* are the product of regional film industries, and the elements¹ (e.g. stylistic, dialogic, structural, etc.) of each film are tailored foremost to the sensibilities of a domestic audience.\n\nIdeally, every one of these films would be exclusively by, about, and for the people of the given subregion (e.g. the film\’s dialogue in an endogenous language, the director and actors embedded in the local community, the script featuring a narrative that conforms to local storytelling practices, with characters\’ decisions arising from traditional systems of ethics). However, due in large part to practical constraints² on film production, the concurrence of all these criteria in a single dramatic, feature-length film can be uncommon. In cases where the primary selection falls short in some way of being exhaustively homegrown, or is otherwise in need of added perspective, or is simply from a place with too many great films to choose just one, alternative offerings can be viewed by clicking the down arrow in the open window, where applicable."
    },
    {
        id: "PMD",
        name: "Preserved Music Drama",
        shortName: "Music Drama",
        type: "theatre",
        header: "An all-embracing synthesis of art forms.",
        info: "The following are genres of music drama—sophisticated narrative performing arts featuring song, dance, and poetry—descended from distinct classical performance repertoires.\n\nFrom libretto and score to costuming and choreography, that the production values of every one of these works are exceedingly spectacular is immediately evident."
    },
    {
        id: "FRT",
        name: "Foundational Religious Texts",
        shortName: "Scripture",
        type: "literature",
        header: "Ideas that have moved a thousand generations.",
        info: "Traditions are the foundations upon which our lives can be built, the roots from which our ideas can grow, from which our decisions in turn can branch; this is the motivating spirit behind the *Foundational Religious Texts* collection, which brings together representatives from a wide range of traditions of independent origin.\n\nWhether most popular in their oral or written format, these *Foundational Religious Texts* are some of the most powerful compositions in human history, directly responsible for the thoughts, actions, and behavior of hundreds of generations of people. The stories, chants, songs, and prayers gathered into these collections share a foundational relationship with the complete breadth of historical and contemporary human cultures, and it\’s from these that all other literary achievement is born. Due to the antiquity of these narrative traditions, the assumption might be that the texts are a strictly pure apotheosis of their class; but to the contrary, they are an ever-culminating synthesis¹ of a variety of influences, interpreted and incorporated from the firsthand perspective of the values of a people."
    },
    {
        id: "GFF",
        name: "Globalization Feature Films",
        shortName: "Feature Film",
        type: "cinema",
        header: "What is the relationship between film and globalization?",
        info: "The resources required to finance a feature film are substantial and often only available to communities with some degree of accountability to foreign economic influence, and correspondingly, a given local movie-going audience may generate insufficient funds to justify initial investment in such a film. Further, although video recording can be used to varying degrees of success in an ethnographic or cultural conservation context, the medium is not itself part of any traditional cultural practice and therefore often requires a relationship with colonial institutions to promote its use.\n\nThis collection is under construction. Some films are available already, but please check back later for updates."
    },
    {
        id: "CSF",
        name: "Cultural Short Films",
        shortName: "Short Film",
        type: "cinema",
        header: "Like a feature film with less barrier to entry.",
        info: "This collection is under construction. Check back later for updates."
    },
    {
        id: "OGM",
        name: "Original Maths",
        shortName: "System",
        type: "systems",
        header: "How many maths are there?",
        info: "We know well enough that the Math we’re taught in schools is something like an anthology of different disciplines (e.g. Algebra, Geometry, Calculus, etc.), yet we still tend to treat it as a monolithic, progressive course of study of something real in itself, obscuring both its heterogeneous origins and inherent practicality. The system we’re taught has its roots in entirely distinct traditions that were slowly and inexhaustively integrated over time, and so that set of sources is of course limited, not absolute, in its ability to capture the complete extent of what the human mind can accomplish using quantitative tools.\n\nTo bring us closer to an accurate understanding of what the symbols and concepts of Maths truly represent, I’ve assembled these mathematical texts and principles from distinct intellectual traditions. With manifold applications across science, engineering, and technology, and with profound beauty and elegance to spare, the ideas collected here offer different inroads into understanding the common patterns underpinning the nature of reality, in all its complexity.\n\nNote, this collection is under construction; even the existing entries are incomplete, and all entries will eventually include demos visualizing the concepts presented, so please continue to check back as we add even more fascinating mathematical ideas.",
        links: ["https://tribalcollegejournal.org/balance-and-harmony-ojibwe-mathematics-at-turtle-mountain-community-college/"]
    },
    {
        id: "UQC",
        name: "Unique Calendars",
        shortName: "Calendars",
        type: "systems",
        header: "This collection is under construction.",
        info: "Check back later for updates."
    },
];