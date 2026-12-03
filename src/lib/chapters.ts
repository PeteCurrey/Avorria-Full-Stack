export type DisciplineChapter = 0 | 1 | 2 | 3 | 4;

export type DisciplinePreviewId = 1 | 2 | 3;

export interface UniverseRuntimeState {
  progress: number;
  chapter: DisciplineChapter;
  pointerX: number;
  pointerY: number;
  previewDiscipline: DisciplinePreviewId | null;
  hoverDiscipline: DisciplinePreviewId | null;
}

export interface ChapterSpec {
  id: DisciplineChapter;
  code: string;
  anchor: string;
  title: string;
  subtitle: string;
  description: string;
  pillars: readonly string[];
  theme: "white" | "laboratory" | "intelligence";
}

export const AVORRIA_CHAPTERS: readonly ChapterSpec[] = [
  {
    id: 0,
    code: "00",
    anchor: "universe",
    title: "The Immersive Digital Universe",
    subtitle: "Creative Technology Studio",
    description:
      "Avorria engineers digital growth, spatial web experiences, and intelligent systems as a single coherent architecture.",
    pillars: ["Digital Growth", "Digital Experiences", "Intelligent Systems"],
    theme: "white",
  },
  {
    id: 1,
    code: "01",
    anchor: "digital-growth",
    title: "Digital Growth",
    subtitle: "Material Laboratory · Precision Acquisition",
    description:
      "Structured demand engineering, technical search architecture, and high-signal conversion systems built for measurable commercial velocity.",
    pillars: [
      "Search & Organic Architecture",
      "Performance Acquisition Systems",
      "Conversion Telemetry & Attribution",
    ],
    theme: "laboratory",
  },
  {
    id: 2,
    code: "02",
    anchor: "digital-experiences",
    title: "Digital Experiences",
    subtitle: "Spatial Studio · Design & Engineering",
    description:
      "Bespoke web platforms, real-time 3D environments, and editorial design systems engineered with sub-second responsiveness.",
    pillars: [
      "Next.js & React Architecture",
      "Real-Time WebGL & Three.js",
      "Choreographed Motion Systems",
    ],
    theme: "white",
  },
  {
    id: 3,
    code: "03",
    anchor: "intelligent-systems",
    title: "Intelligent Systems",
    subtitle: "Intelligence Space · AI Engineering",
    description:
      "Production AI agents, domain knowledge pipelines, and automated operational workflows integrated directly into your stack.",
    pillars: [
      "Custom Agentic Workflows",
      "Retrieval & Knowledge Systems",
      "Applied Automation Engineering",
    ],
    theme: "intelligence",
  },
  {
    id: 4,
    code: "04",
    anchor: "enquire",
    title: "Digital Horizon",
    subtitle: "Begin a Project",
    description:
      "Commission a unified digital architecture across growth, experience, and intelligence.",
    pillars: ["Scope Definition", "Architecture Sprint", "Production Delivery"],
    theme: "white",
  },
] as const;
