"use client";

/**
 * AVORRIA — the header.
 *
 * Ported from the prototype. The bar's backing is a flat gradient,
 * not a backdrop-filter, so nothing passing beneath it is blurred.
 * The hairline along the bottom tracks total scroll progress.
 *
 * Under 860px the links and clocks give way to a Menu button and the
 * full-screen panel below, which wipes open on a clip-path. The open
 * state lives on <body> because that is the selector the prototype's
 * CSS uses, and it closes on any link, on Escape, and whenever the
 * viewport grows back past the breakpoint.
 */

import { useEffect, useRef, useState } from "react";
import { scrollToTarget } from "@/hooks/useLenis";
import { clockIn } from "@/lib/studios";
import { useClock } from "@/hooks/useClock";

/** The mobile panel's own list. This is the prototype's, plus About,
    which its panel omits — leaving the about page unreachable below
    860px. Added on Pete's say-so, in the desktop nav's position. */
const MENU: Array<[string, string]> = [
  ["Capabilities", "#cap"],
  ["Studio", "#handoff"],
  ["About", "/about"],
  ["Approach", "#how"],
  ["Work", "#work"],
  ["Start a project", "#contact"],
];

const LINKS: Array<[string, string]> = [
  ["Capabilities", "#cap"],
  ["Studio", "#handoff"],
  ["About", "/about"],
  ["Approach", "#how"],
  ["Work", "#work"],
];

export default function SiteNav() {
  const ref = useRef<HTMLElement | null>(null);
  const now = useClock();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("menu-open", menuOpen);
    if (!menuOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const mq = window.matchMedia("(max-width: 860px)");
    const onChange = () => {
      if (!mq.matches) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onChange);
    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onChange);
    };
  }, [menuOpen]);

  /* The class outlives the component if it unmounts while open. */
  useEffect(() => () => document.body.classList.remove("menu-open"), []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const frame = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      el.style.setProperty(
        "--sp",
        (max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0).toFixed(
          4,
        ),
      );
      raf = requestAnimationFrame(frame);
    };
    frame();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      <header className="nav" ref={ref}>
        <a
          className="brand"
          href="#movement"
          aria-label="Avorria home"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget(0);
          }}
        >
          AVORRIA
        </a>

        <nav className="links" aria-label="Main">
          {LINKS.map(([label, href]) =>
            href.startsWith("#") ? (
              <a
                key={href}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget(href);
                }}
              >
                {label}
              </a>
            ) : (
              <a key={href} href={href}>
                {label}
              </a>
            ),
          )}
        </nav>

        <div className="nav-r">
          <div className="clocks">
            CHI <span>{now ? clockIn("chi", now) : "--:--"}</span>
            &nbsp;&nbsp;LDN <span>{now ? clockIn("ldn", now) : "--:--"}</span>
          </div>
          <a
            className="btn start"
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget("#contact");
            }}
          >
            <span>Start a project</span>
          </a>
          <button
            className="btn menu-btn"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mm"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span>{menuOpen ? "Close" : "Menu"}</span>
          </button>
        </div>
      </header>

      <nav
        className="mobile-menu"
        id="mm"
        aria-label="Mobile"
        aria-hidden={!menuOpen}
      >
        {MENU.map(([label, href]) => (
          <a
            key={href}
            href={href}
            tabIndex={menuOpen ? undefined : -1}
            onClick={(e) => {
              /* Anchors scroll through Lenis; About is a real page, so
                 it closes the panel and lets the navigation happen. */
              setMenuOpen(false);
              if (!href.startsWith("#")) return;
              e.preventDefault();
              scrollToTarget(href);
            }}
          >
            {label}
          </a>
        ))}
      </nav>
    </>
  );
}
