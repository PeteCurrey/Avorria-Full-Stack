import Link from "next/link";

interface SiteFooterProps {
  dark?: boolean;
}

export function SiteFooter({ dark = false }: SiteFooterProps) {
  const borderClass = dark ? "border-white/15" : "border-navy/12";
  const mutedClass = dark ? "text-white/65" : "text-charcoal/70";
  const headingClass = dark ? "text-white" : "text-navy";

  return (
    <footer className={`border-t ${borderClass} py-16`}>
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <p className={`text-xs font-normal tracking-[0.26em] uppercase ${headingClass}`}>
              Avorria
            </p>
            <p className={`max-w-xs text-sm font-light leading-relaxed ${mutedClass}`}>
              Creative technology studio uniting Digital Growth, Digital Experiences, and
              Intelligent Systems.
            </p>
          </div>

          <div className="space-y-3">
            <p className={`text-[11px] font-normal tracking-[0.18em] uppercase ${mutedClass}`}>
              Disciplines
            </p>
            <ul className="space-y-2 text-sm font-light">
              <li>
                <Link href="/capabilities" className="hover:text-electric">
                  Capabilities Overview
                </Link>
              </li>
              <li>
                <Link href="/capabilities/digital-growth" className="hover:text-electric">
                  01 &mdash; Digital Growth
                </Link>
              </li>
              <li>
                <Link href="/capabilities/digital-experiences" className="hover:text-electric">
                  02 &mdash; Digital Experiences
                </Link>
              </li>
              <li>
                <Link href="/capabilities/intelligent-systems" className="hover:text-electric">
                  03 &mdash; Intelligent Systems
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className={`text-[11px] font-normal tracking-[0.18em] uppercase ${mutedClass}`}>
              Studio
            </p>
            <ul className="space-y-2 text-sm font-light">
              <li>
                <Link href="/work" className="hover:text-electric">
                  Selected Work
                </Link>
              </li>
              <li>
                <Link href="/experiments" className="hover:text-electric">
                  Experiments
                </Link>
              </li>
              <li>
                <Link href="/intelligence" className="hover:text-electric">
                  Intelligence
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-electric">
                  About Avorria
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className={`text-[11px] font-normal tracking-[0.18em] uppercase ${mutedClass}`}>
              Commission
            </p>
            <p className={`text-sm font-light leading-relaxed ${mutedClass}`}>
              Ready to define a digital architecture or intelligent system?
            </p>
            <Link
              href="/start-a-project"
              className="inline-block border border-electric bg-electric px-5 py-2.5 text-xs font-normal tracking-[0.16em] text-white uppercase transition-colors hover:border-navy hover:bg-navy"
            >
              Start a Project
            </Link>
          </div>
        </div>

        <div
          className={`mt-14 flex flex-wrap items-center justify-between gap-4 border-t pt-6 text-xs font-light ${borderClass} ${mutedClass}`}
        >
          <span>&copy; {new Date().getFullYear()} Avorria. All rights reserved.</span>
          <span>Work Sans &middot; Next.js App Router &middot; WebGL2</span>
        </div>
      </div>
    </footer>
  );
}
