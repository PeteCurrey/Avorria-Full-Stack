import { MovementOpening } from "@/components/nocturne/MovementOpening";
import ScrollProvider from "@/components/nocturne/ScrollProvider";
import Loader from "@/components/nocturne/Loader";
import Cursor from "@/components/nocturne/Cursor";
import SiteNav from "@/components/nocturne/SiteNav";
import WorldField from "@/components/nocturne/WorldField";
import Hero from "@/components/nocturne/Hero";
import Manifesto from "@/components/nocturne/Manifesto";
import Capabilities from "@/components/nocturne/Capabilities";
import StudioWatch from "@/components/nocturne/StudioWatch";
import Approach from "@/components/nocturne/Approach";
import Work from "@/components/nocturne/Work";
import Contact from "@/components/nocturne/Contact";
import SiteFooter from "@/components/nocturne/SiteFooter";

/** Section order follows reference/prototype/index.html. */
export default function HomePage() {
  return (
    <>
      {/* HANDOFF.md §6: the film's poster is this page's LCP element, so
          it is fetched at top priority rather than waiting on the CSS to
          discover it. Next hoists this into <head>. It is a plain <img>
          and not next/image — the film needs the unprocessed frame — so
          the preload names the file itself. */}
      <link
        rel="preload"
        as="image"
        href="/media/movement-poster.jpg"
        fetchPriority="high"
      />
      <ScrollProvider />
      <Loader />
      <Cursor />
      <SiteNav />
      <WorldField />
      <main>
        <MovementOpening />
        <Hero />
        <Manifesto />
        <Capabilities />
        <StudioWatch />
        <Approach />
        <Work />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
