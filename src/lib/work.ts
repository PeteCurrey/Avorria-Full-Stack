/**
 * AVORRIA — selected work.
 *
 * Taken verbatim from reference/prototype. These are real current
 * Avorria builds, not invented examples, and the section carries the
 * prototype's own note that each client's permission is needed before
 * it goes live. No metrics are claimed for any of them.
 *
 * `span` is the prototype's grid class: the staggered column spans are
 * what stop the list reading as a plain two-up grid.
 */

export interface Project {
  id: string;
  title: string;
  sector: string;
  tags: string[];
  img: string;
  /** Intrinsic pixel size of the photograph. */
  w: number;
  h: number;
  span: "full" | "l7" | "r5" | "r9";
  body: string;
}

export const WORK: Project[] = [
  {
    id: "entirefm",
    title: "EntireFM",
    sector: "Facilities management",
    tags: ["Web app", "Ecosystem"],
    img: "/img/entirefm.jpg",
    w: 1200,
    h: 799,
    span: "full",
    body:
      "A CAFM platform for a 200-person facilities management business: jobs, assets, compliance and engineers in the field.",
  },
  {
    id: "warrior",
    title: "Warrior Logistics",
    sector: "Fleet and logistics",
    tags: ["AI systems", "Vision"],
    img: "/img/warrior.jpg",
    w: 1200,
    h: 675,
    span: "l7",
    body:
      "An AI walkaround scan that checks a delivery fleet’s vans for damage and tyre wear, with registration lookups and an admin dashboard.",
  },
  {
    id: "contractors",
    title: "Avorria Contractors USA",
    sector: "Construction compliance",
    tags: ["Web app", "AI systems"],
    img: "/img/contractors.jpg",
    w: 1600,
    h: 900,
    span: "r5",
    body:
      "Health and safety, compliance and document control for contractors across the United States.",
  },
  {
    id: "alkota",
    title: "Alkota UK",
    sector: "Industrial distribution",
    tags: ["Web", "Ecommerce", "Growth"],
    img: "/img/alkota.jpg",
    w: 1400,
    h: 1120,
    span: "r9",
    body:
      "Corporate site and a parts, attachments and chemicals store for the UK distributor of an American pressure-washer brand.",
  },
];

export const MARQUEE = [
  "Web platforms",
  "AI systems",
  "Growth",
  "Ecosystems",
  "Chicago",
  "London",
];
