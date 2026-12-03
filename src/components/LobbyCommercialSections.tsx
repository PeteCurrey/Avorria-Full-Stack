import Link from "next/link";

interface LobbyCommercialSectionsProps {
  onOpenEnquiry: () => void;
}

const PROCESS_STEPS = [
  {
    code: "01",
    title: "Discover",
    summary:
      "Understand the business, commercial objectives, operational bottlenecks, and underlying market challenges before proposing technology.",
  },
  {
    code: "02",
    title: "Define",
    summary:
      "Establish strategy, technical scope, priorities, and measurable commercial direction across growth, experience, and automation.",
  },
  {
    code: "03",
    title: "Create",
    summary:
      "Design and engineer the right digital solution—combining editorial craft, custom web architecture, and purposeful AI integration.",
  },
  {
    code: "04",
    title: "Deliver",
    summary:
      "Launch, integrate, test, and optimise across real devices, search telemetry, and production reliability standards.",
  },
  {
    code: "05",
    title: "Evolve",
    summary:
      "Measure real performance, refine conversion pathways, and expand intelligent capabilities as the business scales.",
  },
] as const;

const DEMONSTRATIONS = [
  {
    tag: "Avorria Experiment · Real-Time 3D",
    title: "The Living Form & Chrome Gallery",
    detail:
      "Custom Blender morph-target sculpture rendered in Next.js 15 + React Three Fiber with procedural studio reflections and 195 KB initial JS.",
    href: "/experiments",
    cta: "Explore Experiments",
  },
  {
    tag: "Avorria Concept · Digital Experiences",
    title: "Architectural Commerce & Editorial Platform",
    detail:
      "High-craft modular web architecture pairing server-rendered SEO performance with choreographed GSAP & Motion spatial transitions.",
    href: "/work",
    cta: "View Selected Work",
  },
  {
    tag: "Avorria Concept · Intelligent Systems",
    title: "Structured Intake & Knowledge Workflow",
    detail:
      "Practical AI engineering focused on operational efficiency, internal workflow automation, and grounded decision support.",
    href: "/intelligence",
    cta: "Explore Intelligence",
  },
] as const;

export function LobbyCommercialSections({
  onOpenEnquiry,
}: LobbyCommercialSectionsProps) {
  return (
    <div className="relative z-20 bg-white text-navy">
      {/* 1. Introduction to Avorria */}
      <section className="border-t border-navy/10 py-24 sm:py-32">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 sm:px-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-normal tracking-[0.22em] text-electric uppercase">
              Studio Philosophy
            </p>
          </div>
          <div className="space-y-6 lg:col-span-8">
            <h2 className="max-w-3xl text-3xl font-extralight leading-[1.14] tracking-tight sm:text-5xl">
              Creative thinking, digital engineering, and commercial clarity—built as one connected practice.
            </h2>
            <p className="max-w-2xl text-base font-light leading-relaxed text-charcoal/85 sm:text-lg">
              Most organisations split marketing, web engineering, and AI across disconnected vendors.
              Avorria unites Digital Growth, Digital Experiences, and Intelligent Systems under a
              single architectural standard so brand presence, product craft, and operational
              automation reinforce one another.
            </p>
            <div className="pt-2">
              <Link
                href="/capabilities"
                className="inline-block border-b border-navy pb-1 text-xs font-normal tracking-[0.16em] uppercase transition-colors hover:border-electric hover:text-electric"
              >
                Explore All Capabilities
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Selected Work & Demonstrations */}
      <section className="border-t border-navy/10 bg-surface py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6 pb-12">
            <div className="space-y-3">
              <p className="text-xs font-normal tracking-[0.22em] text-electric uppercase">
                Selected Work &amp; Demonstrations
              </p>
              <h2 className="text-3xl font-extralight tracking-tight sm:text-5xl">
                Capability demonstrated in execution.
              </h2>
            </div>
            <Link
              href="/work"
              className="text-xs font-normal tracking-[0.16em] text-navy uppercase hover:text-electric"
            >
              All Work &amp; Concepts &rarr;
            </Link>
          </div>

          <div className="divide-y divide-navy/12 border-t border-b border-navy/12">
            {DEMONSTRATIONS.map((item, idx) => (
              <article
                key={item.title}
                className="grid gap-6 py-10 lg:grid-cols-12 lg:items-center"
              >
                <div className="lg:col-span-4">
                  <span className="text-[11px] font-normal tracking-[0.18em] text-charcoal/60 uppercase">
                    0{idx + 1} &mdash; {item.tag}
                  </span>
                  <h3 className="mt-2 text-2xl font-extralight tracking-tight text-navy">
                    {item.title}
                  </h3>
                </div>
                <p className="text-sm font-light leading-relaxed text-charcoal/85 lg:col-span-5 sm:text-base">
                  {item.detail}
                </p>
                <div className="lg:col-span-3 lg:text-right">
                  <Link
                    href={item.href}
                    className="inline-block border border-navy/20 px-5 py-2.5 text-xs font-normal tracking-[0.14em] uppercase transition-colors hover:border-electric hover:bg-electric hover:text-white"
                  >
                    {item.cta}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. How We Work (01 Discover -> 05 Evolve) */}
      <section className="border-t border-navy/10 bg-white py-24 sm:py-32">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 sm:px-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28 space-y-4">
              <p className="text-xs font-normal tracking-[0.22em] text-electric uppercase">
                How We Work
              </p>
              <h2 className="text-3xl font-extralight leading-[1.12] tracking-tight sm:text-5xl">
                Five disciplined stages from clarity to evolution.
              </h2>
              <p className="max-w-sm text-sm font-light leading-relaxed text-charcoal/80">
                Every engagement follows a structured commercial and technical cadence—avoiding
                guesswork, bloated templates, and disconnected handoffs.
              </p>
            </div>
          </div>

          <ol className="divide-y divide-navy/12 border-t border-b border-navy/12 lg:col-span-7">
            {PROCESS_STEPS.map((step) => (
              <li key={step.code} className="grid gap-4 py-8 sm:grid-cols-12 sm:items-baseline">
                <span className="text-xs font-normal tracking-[0.18em] text-accent sm:col-span-2">
                  {step.code}
                </span>
                <h3 className="text-2xl font-extralight tracking-tight text-navy sm:col-span-4">
                  {step.title}
                </h3>
                <p className="text-sm font-light leading-relaxed text-charcoal/85 sm:col-span-6">
                  {step.summary}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Why Avorria */}
      <section className="bg-navy py-24 text-white sm:py-32">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 sm:px-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-normal tracking-[0.22em] text-[#93C5FD] uppercase">
              Why Avorria
            </p>
          </div>
          <div className="space-y-8 lg:col-span-8">
            <h2 className="max-w-3xl text-3xl font-extralight leading-[1.14] tracking-tight sm:text-5xl">
              Built for decision-makers who expect craft, speed, and measurable substance.
            </h2>
            <div className="grid gap-8 border-t border-white/15 pt-8 sm:grid-cols-3">
              <div className="space-y-2">
                <p className="text-xs font-normal tracking-[0.16em] text-[#93C5FD] uppercase">
                  Commercial Depth
                </p>
                <p className="text-sm font-light leading-relaxed text-white/80">
                  Strategy, search architecture, and conversion design grounded in business outcomes.
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-normal tracking-[0.16em] text-[#93C5FD] uppercase">
                  Engineering Craft
                </p>
                <p className="text-sm font-light leading-relaxed text-white/80">
                  Clean Next.js, TypeScript, and WebGL systems built for accessibility and speed.
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-normal tracking-[0.16em] text-[#93C5FD] uppercase">
                  Grounded AI
                </p>
                <p className="text-sm font-light leading-relaxed text-white/80">
                  Practical workflow automation and intelligent systems without empty hype.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Final Project Invitation */}
      <section className="border-t border-navy/10 bg-white py-24 sm:py-32">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-10 px-6 sm:px-10 lg:flex-row lg:items-end">
          <div className="space-y-4">
            <p className="text-xs font-normal tracking-[0.22em] text-electric uppercase">
              Project Invitation
            </p>
            <h2 className="max-w-2xl text-3xl font-extralight leading-[1.12] tracking-tight sm:text-5xl">
              Ready to build something distinctive and commercially effective?
            </h2>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/start-a-project"
              className="border border-electric bg-electric px-7 py-3.5 text-xs font-normal tracking-[0.18em] text-white uppercase transition-colors hover:border-navy hover:bg-navy"
            >
              Start a Project
            </Link>
            <button
              type="button"
              onClick={onOpenEnquiry}
              className="border border-navy/25 px-7 py-3.5 text-xs font-normal tracking-[0.18em] text-navy uppercase transition-colors hover:border-navy"
            >
              Quick Brief
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
