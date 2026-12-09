/**
 * AVORRIA — the estate.
 *
 * One source of truth for the About page: where the studios are, what the
 * studios do, how an engagement runs, and the taxonomy the Ecosystem
 * Builder assembles from.
 *
 * The visual direction this encodes comes from "Avorria — The Estate":
 * every building is a layer of a client's business, light is information
 * moving between them, and the work does not stop at the screen. The
 * palette and type are Nocturne's (see styles/tokens.css) — graphite
 * night, ivory light, one cool signal, brass used sparingly.
 */

import type { StudioKey } from "./studios";

/* ================================================================== */
/* Locations                                                           */
/* ================================================================== */

export interface StudioProfile {
  key: StudioKey;
  /** Three.js world X of this city on the field, for the scene overlay. */
  name: string;
  region: string;
  country: string;
  /** How the studio is described on the page. */
  role: string;
  blurb: string;
  /** What is physically and operationally run from here. */
  runs: readonly string[];
  /** Markets served from this desk. */
  markets: readonly string[];
  /** Spoken language of the working day. */
  billing: string;
  /** A real, checkable fact about the room. */
  note: string;
}

export const STUDIO_PROFILES: readonly StudioProfile[] = [
  {
    key: "chi",
    name: "Chicago",
    region: "Illinois",
    country: "United States",
    role: "Engineering and AI systems",
    blurb:
      "The Chicago desk opens the North American day. Platform engineering, integrations and the agent systems that run after hours are built and watched from here.",
    runs: [
      "Platform and integration engineering",
      "AI agents: voice, chat, dispatch",
      "Data spine and warehousing",
      "Release engineering and monitoring",
    ],
    markets: ["United States", "Canada", "LATAM"],
    billing: "USD",
    note: "Central Time. The desk is open 09:00–18:00 local, and the agents it ships do not keep office hours.",
  },
  {
    key: "ldn",
    name: "London",
    region: "Greater London",
    country: "United Kingdom",
    role: "Design, growth and client direction",
    blurb:
      "London opens the day for Europe. Direction, interface design, search and content, and the weekly rhythm with your team are run from here.",
    runs: [
      "Creative direction and interface design",
      "Search, content and AI visibility",
      "Growth engineering and measurement",
      "Client direction and the weekly ops call",
    ],
    markets: ["United Kingdom", "Ireland", "EU", "Middle East"],
    billing: "GBP",
    note: "UK time. Every roadmap, release note and board pack lands in your portal from this desk.",
  },
] as const;

/* ================================================================== */
/* Capabilities — the five layers of the estate                        */
/* ================================================================== */

export interface CapabilityLayer {
  code: string;
  /** Short name used by the HUD and the Builder. */
  name: string;
  /** The building this layer is, in the estate. */
  building: string;
  summary: string;
  /** What we actually do. */
  disciplines: readonly string[];
  /** What you get, named plainly. */
  deliverables: readonly string[];
  /** How it is measured. */
  measures: readonly string[];
  /** Which studio leads it. */
  lead: StudioKey;
}

export const CAPABILITY_LAYERS: readonly CapabilityLayer[] = [
  {
    code: "01",
    name: "Interface",
    building: "The Gallery — front of house",
    summary:
      "Your website is the front door, not a brochure. We design and build it as the first working part of the estate.",
    disciplines: [
      "Creative and art direction",
      "Design systems and interface design",
      "Next.js and React engineering",
      "Real-time 3D and WebGL",
      "Accessibility and performance engineering",
    ],
    deliverables: [
      "Design system and component library",
      "Server-rendered site or web app",
      "Editable content model",
      "Performance budget, held in CI",
    ],
    measures: ["Core Web Vitals", "Sub-2.5s LCP on 4G", "WCAG 2.2 AA"],
    lead: "ldn",
  },
  {
    code: "02",
    name: "Growth",
    building: "The Avenue — demand",
    summary:
      "The engine that brings the right enquiries in, and proves which ones paid for themselves.",
    disciplines: [
      "Technical and editorial SEO",
      "AI visibility — being found inside assistants",
      "Paid search and paid social",
      "Lifecycle, CRM and email",
      "Conversion and landing-page engineering",
    ],
    deliverables: [
      "Keyword and topic architecture",
      "Landing pages wired to the CRM",
      "Attribution from first click to invoice",
      "Monthly growth report in your portal",
    ],
    measures: ["Qualified enquiries", "Cost per qualified enquiry", "Share of AI answers"],
    lead: "ldn",
  },
  {
    code: "03",
    name: "Engineering",
    building: "The Works — platforms",
    summary:
      "The systems behind the screen: the integrations, the back office, the things your team uses every day.",
    disciplines: [
      "Platform and API engineering",
      "Integrations: Xero, Sage, HubSpot, Microsoft 365, Shopify",
      "Internal tools and job management",
      "Commerce and quote-to-order",
      "Cloud infrastructure and CI/CD",
    ],
    deliverables: [
      "Integration layer with real error handling",
      "Internal app for the job your team hates",
      "Infrastructure as code",
      "Runbooks your own people can follow",
    ],
    measures: ["Uptime", "Time saved per week", "Change failure rate"],
    lead: "chi",
  },
  {
    code: "04",
    name: "AI systems",
    building: "The Agent Hall — operations",
    summary:
      "Agents that do work, not agents that chat. Each one answers, books, routes, chases or reports inside how you already run.",
    disciplines: [
      "Agent design and evaluation",
      "Voice and chat reception",
      "Dispatch, routing and scheduling",
      "Document and inspection workflows",
      "Retrieval over your own knowledge",
    ],
    deliverables: [
      "Named agents with written scopes",
      "Human handover rules and escalation",
      "Evaluation suite run on every change",
      "Activity log, visible in your portal",
    ],
    measures: ["Answered out of hours", "Handled without a human", "Escalation accuracy"],
    lead: "chi",
  },
  {
    code: "05",
    name: "Care",
    building: "The Observatory — intelligence",
    summary:
      "One data spine, live reporting, and a team that keeps the whole estate running after the launch party.",
    disciplines: [
      "Hosting, monitoring and incident response",
      "Data spine and warehousing",
      "Live dashboards and board packs",
      "Security patching and dependency care",
      "Continuous improvement, shipped weekly",
    ],
    deliverables: [
      "One dashboard instead of five PDFs",
      "Weekly release notes, with what each change did",
      "Quarterly roadmap review",
      "Annual strategy day",
    ],
    measures: ["Mean time to recovery", "Releases per month", "One number per objective"],
    lead: "ldn",
  },
] as const;

/* ================================================================== */
/* How we partner                                                      */
/* ================================================================== */

export interface PartnerStage {
  when: string;
  title: string;
  happens: string;
  see: string;
  rhythm: string;
}

export const PARTNER_STAGES: readonly PartnerStage[] = [
  {
    when: "Week 1",
    title: "Discovery inside your business",
    happens:
      "We spend time with your team, map how work actually flows, find the friction, and agree the estate: what we build, in what order, and how we measure it.",
    see: "A written ecosystem map and a phased roadmap in your portal.",
    rhythm: "Two working sessions, then the weekly 30-minute call starts.",
  },
  {
    when: "Month 1",
    title: "The first building goes live",
    happens:
      "Usually the website or the first agent. Shipped, tested on real customers, and measured from day one.",
    see: "Launch notes, speed and search scores, first enquiries tracked.",
    rhythm: "Weekly ops call. Fixes and improvements every week.",
  },
  {
    when: "Quarter 1",
    title: "Connected",
    happens:
      "Leads flow into your CRM, operations join up, and your tools talk to each other. The data spine starts filling.",
    see: "A live dashboard instead of a monthly PDF.",
    rhythm: "Monthly growth report. First quarterly roadmap review.",
  },
  {
    when: "Year 1",
    title: "Running as one",
    happens:
      "Your estate is run, not just maintained: agents tuned, content shipped, systems extended as the business changes.",
    see: "Every change logged in the portal, with what it did.",
    rhythm: "Weekly ops, monthly growth, quarterly roadmap, annual strategy day.",
  },
  {
    when: "Year 2",
    title: "Compounding",
    happens:
      "New buildings go up on the same spine. Because we know your business inside out, each one is faster and cheaper than the last.",
    see: "A board-ready view of the whole digital estate.",
    rhythm: "Same rhythm, bigger ambitions.",
  },
] as const;

export interface EngagementModel {
  code: string;
  name: string;
  shape: string;
  detail: string;
  includes: readonly string[];
  recommended?: boolean;
}

export const ENGAGEMENT_MODELS: readonly EngagementModel[] = [
  {
    code: "A",
    name: "Build",
    shape: "Fixed scope",
    detail:
      "A defined project: a website, an agent, or one system. Handed over with training and a support period.",
    includes: ["One layer of the estate", "Training for your team", "Documented handover", "Support period"],
  },
  {
    code: "B",
    name: "Build and run",
    shape: "Project, then retained",
    detail:
      "The project, then hosting, monitoring, monthly improvements and reporting inside your portal.",
    includes: ["Everything in Build", "Hosting and monitoring", "Monthly improvements", "Live reporting"],
  },
  {
    code: "C",
    name: "Embedded partner",
    shape: "Retained team",
    detail:
      "A senior team across every layer, on one roadmap: weekly ops call, quarterly planning, new buildings as you grow.",
    includes: [
      "All five layers",
      "One roadmap, one team",
      "Weekly ops, quarterly planning",
      "New buildings on the same spine",
    ],
    recommended: true,
  },
] as const;

/* ================================================================== */
/* The client portal — demo data for the preview tool                  */
/* ================================================================== */

export interface PortalRow {
  label: string;
  state: string;
  tone?: "live" | "signal" | "mute";
}

export interface PortalTab {
  id: string;
  label: string;
  caption: string;
  rows: readonly PortalRow[];
}

export const PORTAL_TABS: readonly PortalTab[] = [
  {
    id: "roadmap",
    label: "Roadmap",
    caption: "One roadmap, agreed quarterly, visible every day.",
    rows: [
      { label: "Quote-to-order system", state: "In build", tone: "signal" },
      { label: "AI receptionist, phase 2", state: "Next" },
      { label: "Spring campaign pages", state: "Planned", tone: "mute" },
      { label: "Website speed work", state: "Shipped", tone: "live" },
    ],
  },
  {
    id: "agents",
    label: "Agent activity",
    caption: "Every job an agent handled, with the time it happened.",
    rows: [
      { label: "Receptionist answered an out-of-hours enquiry", state: "22:14", tone: "live" },
      { label: "Booking agent confirmed a site visit", state: "08:02", tone: "live" },
      { label: "Finance chaser sent a polite reminder", state: "09:30" },
      { label: "Reporting agent built the weekly summary", state: "Mon 07:00", tone: "mute" },
    ],
  },
  {
    id: "releases",
    label: "Releases",
    caption: "What changed, when, and what it did.",
    rows: [
      { label: "Homepage hero refresh", state: "This week", tone: "signal" },
      { label: "Contact form now routes to CRM", state: "Last week" },
      { label: "New service page: maintenance", state: "2 weeks ago" },
      { label: "Image compression across the site", state: "3 weeks ago", tone: "mute" },
    ],
  },
  {
    id: "requests",
    label: "Requests",
    caption: "Ask for anything here. It is triaged the same day.",
    rows: [
      { label: "Add a new team member to the site", state: "Done", tone: "live" },
      { label: "Change opening hours", state: "Done", tone: "live" },
      { label: "Quote template update", state: "In progress", tone: "signal" },
      { label: "New landing page for a tender", state: "Scoping" },
    ],
  },
] as const;

/* ================================================================== */
/* Ecosystem Builder taxonomy                                          */
/* ================================================================== */

export interface Industry {
  label: string;
  /** The operational module this industry always needs first. */
  module: string;
}

export const INDUSTRIES: readonly Industry[] = [
  { label: "Facilities management", module: "Job and engineer management app" },
  { label: "Logistics and fleet", module: "Vehicle inspection and fleet app" },
  { label: "Professional services", module: "Client onboarding portal" },
  { label: "Retail and ecommerce", module: "Online store with stock sync" },
  { label: "Manufacturing", module: "Quote-to-order system" },
  { label: "Construction and trades", module: "Site programme and snagging app" },
] as const;

/** Tools we connect to. `layer` is the layer the connector lands in. */
export const TOOLS: readonly { label: string; layer: number }[] = [
  { label: "Xero", layer: 4 },
  { label: "Sage", layer: 4 },
  { label: "HubSpot", layer: 1 },
  { label: "Salesforce", layer: 1 },
  { label: "Microsoft 365", layer: 2 },
  { label: "Google Workspace", layer: 2 },
  { label: "Shopify", layer: 1 },
] as const;

export interface Problem {
  label: string;
  /** Items this problem adds, as [layerIndex, item] pairs. */
  adds: readonly (readonly [number, string])[];
}

export const PROBLEMS: readonly Problem[] = [
  {
    label: "Not enough of the right enquiries",
    adds: [
      [1, "Search and landing pages"],
      [1, "Paid search with CRM attribution"],
    ],
  },
  {
    label: "Our website is slow or dated",
    adds: [
      [0, "Performance rebuild, sub-2.5s"],
      [0, "Design system and component library"],
    ],
  },
  {
    label: "Admin eats our team's time",
    adds: [
      [2, "Workflow automation"],
      [3, "Document and approval agent"],
    ],
  },
  {
    label: "Missed calls and slow replies",
    adds: [
      [3, "AI receptionist — voice and chat"],
      [3, "Booking and confirmation agent"],
    ],
  },
  {
    label: "No single view of the numbers",
    adds: [
      [4, "One data spine"],
      [4, "Live dashboard and board pack"],
    ],
  },
  {
    label: "Invisible in ChatGPT and AI search",
    adds: [
      [1, "AI visibility programme"],
      [1, "Structured data and entity work"],
    ],
  },
  {
    label: "Nobody owns it after launch",
    adds: [
      [4, "Hosting, monitoring, incident response"],
      [4, "Weekly releases, logged"],
    ],
  },
] as const;

export interface BuiltPhase {
  code: string;
  name: string;
  note: string;
  items: readonly string[];
}

export interface BuiltEstate {
  headline: string;
  /** One list per capability layer, index-aligned to CAPABILITY_LAYERS. */
  layers: readonly (readonly string[])[];
  phases: readonly BuiltPhase[];
  /** Total distinct buildings, for the HUD. */
  count: number;
  lead: string;
}

/**
 * Assembles an estate from the three answers. Pure, so the result is
 * identical on the server and the client and the preview can be rendered
 * without an effect.
 */
export function buildEstate(
  industryIndex: number,
  toolIndexes: readonly number[],
  problemIndexes: readonly number[],
): BuiltEstate {
  const industry = INDUSTRIES[industryIndex] ?? INDUSTRIES[0]!;
  const layers: string[][] = [[], [], [], [], []];

  // Front of house always exists: the website is the front door.
  layers[0]!.push("Website on the Avorria stack");
  // The industry always brings its operational module.
  layers[2]!.push(industry.module);

  problemIndexes.forEach((p) => {
    PROBLEMS[p]?.adds.forEach(([layer, item]) => {
      const bucket = layers[layer];
      if (bucket && !bucket.includes(item)) bucket.push(item);
    });
  });

  if (!layers[1]!.length) layers[1]!.push("Email and CRM nurture");
  if (!layers[4]!.length) layers[4]!.push("Live dashboard in your portal");

  toolIndexes.forEach((t) => {
    const tool = TOOLS[t];
    if (!tool) return;
    const item = `Connect to ${tool.label}`;
    const bucket = layers[tool.layer];
    if (bucket && !bucket.includes(item)) bucket.push(item);
  });

  const all = layers.flat();
  const first = problemIndexes.length ? PROBLEMS[problemIndexes[0]!]?.label : undefined;

  return {
    headline: `Bespoke estate · ${industry.label}`,
    layers,
    count: all.length,
    lead: first ? `Phase 1 leads with: ${first.toLowerCase()}.` : "Phase 1 leads with the front door.",
    phases: [
      {
        code: "Phase 1",
        name: "Foundation",
        note: "Front of house and your most urgent problem, live and measured.",
        items: [...layers[0]!, ...layers[2]!.slice(0, 1)],
      },
      {
        code: "Phase 2",
        name: "Connect",
        note: "Growth engine and operations joined to the tools you already use.",
        items: [...layers[1]!, ...layers[2]!.slice(1), ...layers[3]!],
      },
      {
        code: "Phase 3",
        name: "Compound",
        note: "One data spine and live reporting, run with you every month.",
        items: [...layers[4]!],
      },
    ],
  };
}

/* ================================================================== */
/* Numbers we are willing to put on the page                           */
/* ================================================================== */

export const ESTATE_FACTS: readonly { value: string; label: string; note: string }[] = [
  { value: "2", label: "Studios", note: "Chicago and London, on one line of light." },
  { value: "5", label: "Layers", note: "Interface, growth, engineering, AI systems, care." },
  { value: "1", label: "Team", note: "The people who design it are the people who run it." },
  { value: "0", label: "Handovers", note: "Nothing is thrown over a wall to a delivery pod." },
] as const;
