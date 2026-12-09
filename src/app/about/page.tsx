import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ScrollProvider from "@/components/nocturne/ScrollProvider";
import JourneyFilm from "@/components/about/JourneyFilm";
import AboutReveals from "@/components/about/AboutReveals";
import CityClock from "@/components/about/CityClock";
import "@/styles/about.css";

export const metadata: Metadata = {
  title: "About",
  description:
    "Avorria is a senior digital studio in Chicago and London. We design and build the websites, growth engines and AI systems behind international brands, then stay on as part of the team.",
};

/* Section order and copy follow reference/prototype/about.html. */
export default function AboutPage() {
  return (
    <div className="about-page">
      {/* The journey film's poster is this page's LCP element. */}
      <link
        rel="preload"
        as="image"
        href="/media/journey-poster.jpg"
        fetchPriority="high"
      />
      <ScrollProvider />
      <AboutReveals />
      <JourneyFilm />

      <section className="band" id="who">
        <div className="wrap who">
          <p className="big">
            Avorria is a senior digital studio. We design and build the
            websites, growth engines and AI systems behind international
            brands, then stay on as part of the team.
          </p>
          <div className="facts">
            <div>
              <span>Studios</span>
              <span>Chicago · London</span>
            </div>
            <div>
              <span>Disciplines</span>
              <span>Web · Growth · AI</span>
            </div>
            <div>
              <span>Engagement</span>
              <span>Long-term partner</span>
            </div>
            <div>
              <span>Clients</span>
              <span>UK, US &amp; Europe</span>
            </div>
          </div>
        </div>
      </section>

      <section className="band" id="what">
        <div className="wrap">
          <div className="what-head">
            <div>
              <h2>What we do.</h2>
              <p className="lede" style={{ marginTop: 14 }}>
                Three disciplines, planned together and built by the same
                people.
              </p>
            </div>
            <Link className="btn mag" href="/#cap">
              See the capabilities
            </Link>
          </div>
          <div className="cards">
            {[
              {
                img: "cap-web",
                iw: 1400,
                ih: 1120,
                alt: "Curved modern facade with a fine grid of windows",
                h: "Websites & platforms",
                p: "Marketing sites, commerce and the client portals behind them. Fast to load, easy to run, built to last.",
                chips: ["Corporate sites", "Ecommerce", "Client portals"],
              },
              {
                img: "cap-growth",
                iw: 1400,
                ih: 1050,
                alt: "Person reviewing performance data on a laptop",
                h: "Growth & search",
                p: "Technical SEO, AI answer visibility and conversion work, so the right buyers find you and act.",
                chips: ["Technical SEO", "AI visibility", "Conversion"],
              },
              {
                img: "cap-ai",
                iw: 1600,
                ih: 900,
                alt: "Blue and clear glass forms arranged on white",
                h: "AI systems",
                p: "Agents and automations wired into how your business actually runs, with your team in control.",
                chips: ["Agents", "Automation", "Internal tools"],
              },
            ].map((c) => (
              <article className="card" key={c.img}>
                <div className="ph">
                  {/* Intrinsic width/height rather than `fill`: the card's
                      own CSS already covers the 4/3 box, and fill would
                      write inline position rules over it. */}
                  <Image
                    src={`/img/${c.img}.jpg`}
                    alt={c.alt}
                    width={c.iw}
                    height={c.ih}
                    sizes="(max-width: 900px) 92vw, 30vw"
                    loading="lazy"
                  />
                </div>
                <div className="bd">
                  <h3>{c.h}</h3>
                  <p>{c.p}</p>
                  <div className="chips">
                    {c.chips.map((ch) => (
                      <span key={ch}>{ch}</span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band" id="where">
        <div className="wrap where">
          <div className="copy">
            <div>
              <h2>Where we are.</h2>
              <p className="lede" style={{ marginTop: 16 }}>
                Two studios, one team. Chicago looks after North America,
                London looks after the UK and Europe, and both work on the same
                projects with the same people.
              </p>
            </div>
            <p className="note">Local times are live.</p>
          </div>
          <figure className="city">
            <Image
              src="/img/chicago.jpg"
              alt="Chicago skyline at sunset"
              width={1400}
              height={962}
              sizes="(max-width: 900px) 92vw, 34vw"
              loading="lazy"
            />
            <figcaption>
              <div>
                Chicago
                <br />
                <span>North America</span>
              </div>
              <CityClock studio="chi" />
            </figcaption>
          </figure>
          <figure className="city">
            <Image
              src="/img/london.jpg"
              alt="The City of London across the Thames"
              width={1400}
              height={933}
              sizes="(max-width: 900px) 92vw, 34vw"
              loading="lazy"
            />
            <figcaption>
              <div>
                London
                <br />
                <span>UK &amp; Europe</span>
              </div>
              <CityClock studio="ldn" />
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="band" id="how">
        <div className="wrap">
          <h2>How we work.</h2>
          <p className="lede" style={{ marginTop: 16 }}>
            Launch is the start of the work, not the end of it. The people who
            build your platform are the ones who look after it, grow it and add
            to it.
          </p>
          <div className="p-grid">
            {[
              ["In your channels", "We join your Slack or Teams and work in the open with your people."],
              ["One roadmap", "Web, growth and AI planned together, reviewed with you every month."],
              ["Senior hands", "The team you meet is the team that builds. No hand-offs to juniors."],
              ["You own it all", "Code, accounts, data and models are yours from the first day."],
            ].map(([h, p]) => (
              <div className="p" key={h}>
                <i />
                <h3>{h}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band" id="people">
        <div className="wrap">
          <h2>The people you&rsquo;ll work with.</h2>
          <div className="ppl">
            <div className="person">
              <div className="av">PC</div>
              <h3>Pete Currey</h3>
              <small>Founder</small>
              <p>
                More than 20 years founding and running businesses across
                facilities management, distribution and digital. Built the CAFM
                platform, garage and dealer management systems behind them.
              </p>
            </div>
            {[0, 1].map((i) => (
              <div className="person tbc" key={i}>
                <div className="av">—</div>
                <h3>Team member</h3>
                <small>Role to confirm</small>
                <p>One line on what they build.</p>
              </div>
            ))}
          </div>
          <p className="note" style={{ marginTop: 16 }}>
            Team profiles to be added.
          </p>
        </div>
      </section>

      <section className="band" id="cta">
        <div className="wrap">
          <h2>Digital work, landed in the real world.</h2>
          <p>
            Tell us what you&rsquo;re building. A partner replies within one
            working day.
          </p>
          <Link className="btn solid mag" href="/#contact">
            Start a project
          </Link>
        </div>
      </section>

      <footer>
        <span>Avorria · Chicago · London</span>
        <span>
          <Link href="/">Home</Link> · Working draft, December 2026
        </span>
        <span className="credit">
          Journey film generated for Avorria. Photography via Unsplash.
        </span>
      </footer>
    </div>
  );
}
