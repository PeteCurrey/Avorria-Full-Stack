export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-between px-6 py-16 sm:px-12">
      <header className="flex items-center justify-between border-b border-navy/10 pb-6">
        <span className="text-sm font-medium tracking-[0.22em] text-navy uppercase">
          Avorria
        </span>
        <span className="text-xs tracking-[0.14em] text-charcoal/70 uppercase">
          Foundation Ready
        </span>
      </header>

      <section className="my-20 space-y-6">
        <p className="text-xs font-medium tracking-[0.2em] text-electric uppercase">
          Technical Foundation
        </p>
        <h1 className="max-w-3xl text-4xl font-light tracking-tight text-navy sm:text-6xl">
          The Immersive Digital Universe.
        </h1>
        <p className="max-w-xl text-base font-light leading-relaxed text-charcoal/80">
          Next.js App Router, React 19, Tailwind CSS v4, Three.js, React Three
          Fiber, Drei, Motion, and GSAP are configured and verified for
          lightweight production.
        </p>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-navy/10 pt-6 text-xs text-charcoal/60">
        <span>White-first spatial system &middot; Work Sans</span>
        <span className="text-accent">Phase 0: Foundation</span>
      </footer>
    </main>
  );
}
