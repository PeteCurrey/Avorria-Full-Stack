"use client";

/**
 * AVORRIA — the brief (`#contact`).
 *
 * Two city plates with live local time, and the brief form. Ported
 * from the prototype; the one change is what happens on submit. The
 * prototype says "this mock-up does not send anything", which is
 * honest for a mock-up. Here the form posts to Supabase when it is
 * configured and says plainly that it is not connected when it is
 * not — never a success message for something that did not send.
 */

import Image from "next/image";
import { useState } from "react";
import { STUDIO_LIST, clockIn, isOpen, studioState } from "@/lib/studios";
import { useClock } from "@/hooks/useClock";
import { STUDIO_EMAIL, briefConfigured, sendBrief } from "@/lib/brief";

const PLATES: Record<string, { src: string; w: number; h: number; alt: string; coords: string }> = {
  chi: {
    src: "/img/chicago.jpg",
    w: 1400,
    h: 962,
    alt: "Chicago skyline at sunset, reflected in still water",
    coords: "41.88° N, 87.63° W",
  },
  ldn: {
    src: "/img/london.jpg",
    w: 1400,
    h: 933,
    alt: "The City of London skyline across the Thames",
    coords: "51.51° N, 0.13° W",
  },
};

const NEEDS: Array<[string, string]> = [
  ["web", "Web platform"],
  ["ai", "AI systems"],
  ["growth", "Growth"],
  ["eco", "The whole ecosystem"],
];

type State = "idle" | "sending" | "sent" | "error";

export default function Contact() {
  const now = useClock();
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");
  const [needs, setNeeds] = useState<string[]>([]);

  const toggle = (v: string) =>
    setNeeds((n) => (n.includes(v) ? n.filter((x) => x !== v) : [...n, v]));

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = new FormData(form);
    const name = String(d.get("name") ?? "").trim();
    const email = String(d.get("email") ?? "").trim();

    if (!name || !email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setError("A name and a working email address, and we can get started.");
      return;
    }
    setError("");
    setState("sending");

    const res = await sendBrief({
      name,
      email,
      company: String(d.get("company") ?? "").trim(),
      needs,
      msg: String(d.get("msg") ?? "").trim(),
    });

    if (res.ok) {
      setState("sent");
      form.reset();
      setNeeds([]);
    } else {
      setState("error");
      setError(
        res.reason === "unconfigured"
          ? `The brief inbox is not connected on this build yet, so nothing was sent. Write to ${STUDIO_EMAIL} and it reaches the same place.`
          : `That did not go through${res.detail ? ` (${res.detail})` : ""}. Write to ${STUDIO_EMAIL} instead.`,
      );
    }
  }

  return (
    <section className="band contact" id="contact" aria-label="Contact">
      <div className="cities">
        {STUDIO_LIST.map((s) => {
          const plate = PLATES[s.key];
          if (!plate) return null;
          return (
            <figure className="cityp" key={s.key} data-cursor="Studio">
              {/* Intrinsic size, not `fill`: `.cityp img` carries the
                  parallax overscan that fill's inline insets would
                  overwrite. */}
              <Image
                src={plate.src}
                alt={plate.alt}
                width={plate.w}
                height={plate.h}
                sizes="(max-width: 900px) 94vw, 46vw"
                loading="lazy"
              />
              <figcaption>
                <span className="cn">{s.name}</span>
                <span className="cr">
                  <span className="ct">{now ? clockIn(s.key, now) : "--:--"}</span>
                  <span>
                    <i className="live" data-on={now ? isOpen(s.key, now) : false} />
                    {now ? studioState(s.key, now) : " "}
                  </span>
                  <span>{plate.coords}</span>
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>

      <div className="ct-grid">
        <div>
          <p className="kicker">Start a project</p>
          <h2 className="h2">Let&rsquo;s build what&rsquo;s next.</h2>
          <p className="ct-lede">
            Tell us a little about the business and what you need. A senior
            person from whichever studio is closest replies within one working
            day.
          </p>
        </div>

        <div aria-live="polite">
          {state === "sent" ? (
            <div className="thanks is-on">
              <h3>Signal received.</h3>
              <p>
                Your brief is with the studio. A senior person replies within
                one working day.
              </p>
              <button
                className="btn thanks__again"
                type="button"
                onClick={() => setState("idle")}
              >
                <span>Send another</span>
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate>
              <div className="two">
                <div className="fl">
                  <label htmlFor="fName">Your name</label>
                  <input id="fName" name="name" autoComplete="name" required />
                </div>
                <div className="fl">
                  <label htmlFor="fMail">Work email</label>
                  <input id="fMail" name="email" type="email" autoComplete="email" required />
                </div>
              </div>

              <div className="fl">
                <label htmlFor="fCo">Company</label>
                <input id="fCo" name="company" autoComplete="organization" />
              </div>

              <fieldset className="fl">
                <legend>What do you need?</legend>
                <div className="pick">
                  {NEEDS.map(([v, label]) => (
                    <span key={v}>
                      <input
                        type="checkbox"
                        id={`n-${v}`}
                        checked={needs.includes(v)}
                        onChange={() => toggle(v)}
                      />
                      <label htmlFor={`n-${v}`}>{label}</label>
                    </span>
                  ))}
                </div>
              </fieldset>

              <div className="fl">
                <label htmlFor="fMsg">What are you building?</label>
                <textarea id="fMsg" name="msg" />
              </div>

              <p className="sm ct-err" role="alert">
                {error}
              </p>

              {!briefConfigured && !error && (
                <p className="sm ct-err">
                  Note: the brief inbox is not connected on this build yet.
                </p>
              )}

              <button className="send" type="submit" disabled={state === "sending"}>
                <span>{state === "sending" ? "Sending…" : "Send brief"}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
