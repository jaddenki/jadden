export interface Work {
    name: string;
    date: string;
    tag: string;
    href?: string;
    // Home gallery tile that hovering this row scrolls to.
    gridIndex?: number;
    // Arrays show side by side.
    previewSrc?: string | string[];
    previewAlt?: string;
    previewText?: string;
    previewWidth?: number;
    previewHeight?: number;
    previewScale?: number;
}

const work: Work[] = [
    {
        name: "Infisical Ad Campaign",
        date: "2026-10",
        previewSrc: [
            "/img/previews/infisical-ad-1.webp",
            "/img/previews/infisical-ad-2.webp",
            "/img/previews/infisical-ad-3.webp",
        ],
        previewAlt: "Infisical billboards and subway ad",
        previewScale: 2,
        tag: "Print",
    },
    {
        name: "403",
        date: "2026-09",
        href: "https://infisical.com/403",
        previewText: "btw api key is dGhpcyBpcyBub3cgYSBwdWJsaWMga2V5",
        tag: "Game",
    },
    {
        name: "Next Chapter",
        date: "2026-04",
        href: "https://nextchapter-site.vercel.app/",
        previewText: "w/ lowercase.club ↗",
        tag: "Design Direction",
    },
    {
        name: "Reactor",
        date: "2026-02",
        href: "https://reactor-site.vercel.app/manifesto",
        previewText: "w/ lowercase.club ↗",
        tag: "Motion",
    },
    {
        name: "sketchi",
        date: "2026-09",
        href: "https://sketchi.ing",
        previewSrc: "/img/previews/sketchi.webp",
        previewWidth: 228,
        previewAlt: "Sketchi Game",
        previewText: "Impostor Web Game ↗",
        tag: "Game",
    },
    {
        name: "Riyo Productions",
        date: "2026-08",
        href: "https://riyoproductions.com",
        previewText: "riyoproductions.com ↗",
        tag: "Design & Dev",
    },
    {
        name: "jam.ms",
        date: "2026-06",
        href: "https://jam.ms",
        previewSrc: "/img/previews/jamms.webp",
        previewAlt: "jam.ms preview",
        tag: "Design & Dev",
    },
    {
        name: "kiwi's shop",
        date: "2026-03",
        href: "https://shop.kiwis.page",
        previewText: "shop.kiwis.page ↗",
        tag: "Design & Dev",
    },
    {
        name: "Avec",
        date: "2026-08",
        href: "https://avec.ai",
        gridIndex: 0,
        previewText: "avec.ai ↗",
        tag: "Video",
    },
    {
        name: "Beside",
        date: "2026-07",
        href: "https://beside.com",
        gridIndex: 3,
        previewText: "beside.com ↗",
        tag: "Video",
    },
    {
        name: "Agent Proxy",
        date: "2026-07",
        href: "https://x.com/infisical/status/2082864780402950210?s=20",
        gridIndex: 2,
        previewText: "Launch Video ↗",
        tag: "Video",
    },
    {
        name: "Circleback",
        date: "2026-05",
        href: "https://x.com/circlebackai/status/2060045095500750876?s=20",
        previewText: "Launch Video ↗",
        tag: "Video",
    },
    {
        name: "Infisical",
        date: "2026-04",
        href: "https://infisical.com/careers",
        gridIndex: 9,
        previewSrc: "/img/previews/infisical.webp",
        previewAlt: "Infisical homepage",
        tag: "Design & Dev",
    },
    {
        name: "Capy",
        date: "2026-03",
        href: "https://x.com/capydotai/status/2031430074940195126",
        gridIndex: 6,
        previewText: "Launch Video ↗",
        tag: "Video",
    },
    {
        name: "PixelHackers",
        date: "2026-03",
        href: "https://x.com/igarakii/status/2029082607711863007?s=20",
        previewText: "Still working on it...↗",
        tag: "Typeface",
    },
    {
        name: "etea.cafe",
        date: "2026-01",
        href: "https://etea.cafe",
        previewText: "Daily Web Game ↗",
        tag: "Game",
    },
    {
        name: "Respell AI",
        date: "2026-02",
        href: "https://respell.ai",
        gridIndex: 10,
        previewText: "Site ↗",
        tag: "Video",
    },
    {
        name: "Spread the Love",
        date: "2025-09",
        href: "https://store.steampowered.com/app/3852520/Spread_The_Love/",
        gridIndex: 11,
        previewText: "Steam ↗",
        tag: "Game",
    },
    {
        name: "ETea",
        date: "2024-12",
        previewSrc: "/img/previews/etea-exhibition.webp",
        previewAlt: "People playing ETea in a gallery, sketches on the wall",
        previewWidth: 160,
        previewHeight: 120,
        previewScale: 2,
        tag: "Exhibition",
    },
];

export default work.sort((a, b) => b.date.localeCompare(a.date));
