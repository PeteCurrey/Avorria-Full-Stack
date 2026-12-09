/**
 * AVORRIA — what we build.
 *
 * Copy is the prototype's, word for word. `rail` is the short label
 * under the chapter rail; `shape` ties the chapter to a form in the
 * world field, so the thing behind the words is the thing described.
 */

export interface Capability {
  id: string;
  rail: string;
  kicker: string;
  title: string;
  body: string;
  chips: string[];
}

export const CAPABILITIES: Capability[] = [
  {
    id: "cap-web",
    rail: "Web",
    kicker: "Web platforms",
    title: "Websites and web apps, engineered like products.",
    body:
      "Fast, accessible and cinematic where it earns its place. Built on a modern stack your own team can run.",
    chips: [
      "Next.js and headless",
      "Ecommerce",
      "Motion and 3D",
      "Performance",
      "Accessibility",
      "A CMS people enjoy",
    ],
  },
  {
    id: "cap-ai",
    rail: "AI",
    kicker: "AI systems",
    title: "AI that does real work inside your business.",
    body:
      "Agents, automations and assistants wired into your own data and tools, with the governance to run them safely.",
    chips: [
      "Agents and automation",
      "Search over your data",
      "Staff and customer assistants",
      "Vision and document AI",
      "AI governance",
    ],
  },
  {
    id: "cap-growth",
    rail: "Growth",
    kicker: "Growth",
    title: "Growth you can measure, in pounds and in dollars.",
    body:
      "Search, paid and content run as one engine, with clean analytics so every decision rests on real numbers.",
    chips: [
      "Technical SEO",
      "AI search visibility",
      "Paid media",
      "Conversion optimisation",
      "Analytics and attribution",
    ],
  },
  {
    id: "cap-eco",
    rail: "Ecosystems",
    kicker: "Ecosystems",
    title: "One connected system, looked after for the long run.",
    body:
      "Your site, AI, CRM and data working as a single estate. We stay on to run it, measure it and improve it.",
    chips: [
      "CRM and ERP integration",
      "Portals and dashboards",
      "Data pipelines",
      "Retained teams",
    ],
  },
];
