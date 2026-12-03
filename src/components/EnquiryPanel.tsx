"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AVORRIA_EASE, MOTION_TIMING } from "@/animations/presets";

interface EnquiryPanelProps {
  open: boolean;
  onClose: () => void;
}

const DISCIPLINES = [
  "Digital Growth",
  "Digital Experiences",
  "Intelligent Systems",
] as const;

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function EnquiryPanel({ open, onClose }: EnquiryPanelProps) {
  const [selected, setSelected] = useState<string[]>(["Digital Experiences"]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [brief, setBrief] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      openerRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      requestAnimationFrame(() => {
        closeButtonRef.current?.focus();
      });
    } else if (!open && wasOpenRef.current) {
      openerRef.current?.focus();
      openerRef.current = null;
    }
    wasOpenRef.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;
      const focusables = Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      );
      if (focusables.length === 0) return;

      const first = focusables[0]!;
      const last = focusables[focusables.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const toggleDiscipline = (item: string) => {
    setSelected((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: MOTION_TIMING.fast, ease: AVORRIA_EASE }}
          className="fixed inset-0 z-50 flex justify-end bg-navy/40 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-title"
          onClick={onClose}
        >
          <motion.div
            ref={panelRef}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: MOTION_TIMING.base, ease: AVORRIA_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto bg-white p-8 text-navy sm:p-12"
          >
            <div>
              <div className="flex items-center justify-between border-b border-navy/10 pb-6">
                <span className="text-xs font-normal tracking-[0.22em] text-electric uppercase">
                  Project Enquiry
                </span>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  className="text-xs font-normal tracking-[0.16em] text-charcoal/70 uppercase hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric"
                >
                  Close
                </button>
              </div>

              <h2
                id="enquiry-title"
                className="mt-8 text-3xl font-extralight tracking-tight text-navy"
              >
                Commission an architecture.
              </h2>

              {submitted ? (
                <div className="mt-10 border-l-2 border-electric pl-6">
                  <p className="text-base font-light text-navy">
                    Brief prepared for {name}.
                  </p>
                  <p className="mt-3 text-sm font-light leading-relaxed text-charcoal/80">
                    Selected scope:{" "}
                    {selected.length > 0 ? selected.join(", ") : "General Advisory"}.
                    A direct email link can be opened below to transmit your brief.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-4">
                    <a
                      href={`mailto:hello@avorria.com?subject=${encodeURIComponent(
                        `Avorria Project Enquiry — ${name}`
                      )}&body=${encodeURIComponent(
                        `Name: ${name}\nEmail: ${email}\nDisciplines: ${selected.join(", ")}\n\nBrief:\n${brief}`
                      )}`}
                      className="border border-electric bg-electric px-5 py-3 text-xs font-normal tracking-[0.16em] text-white uppercase focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
                    >
                      Open in Mail Client
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="border border-navy/20 px-5 py-3 text-xs font-normal tracking-[0.16em] text-navy uppercase focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric"
                    >
                      Edit Brief
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                  <fieldset>
                    <legend className="text-xs font-normal tracking-[0.16em] text-charcoal/70 uppercase">
                      Disciplines
                    </legend>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {DISCIPLINES.map((item) => {
                        const active = selected.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleDiscipline(item)}
                            className={`border px-3.5 py-2 text-xs font-normal tracking-[0.08em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric ${
                              active
                                ? "border-electric bg-electric text-white"
                                : "border-navy/20 text-navy hover:border-navy"
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div>
                    <label
                      htmlFor="enquiry-name"
                      className="block text-xs font-normal tracking-[0.16em] text-charcoal/70 uppercase"
                    >
                      Name
                    </label>
                    <input
                      id="enquiry-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="mt-2 w-full border-b border-navy/20 bg-transparent py-2.5 text-sm font-light text-navy placeholder:text-charcoal/40 focus:border-electric focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-email"
                      className="block text-xs font-normal tracking-[0.16em] text-charcoal/70 uppercase"
                    >
                      Work Email
                    </label>
                    <input
                      id="enquiry-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="mt-2 w-full border-b border-navy/20 bg-transparent py-2.5 text-sm font-light text-navy placeholder:text-charcoal/40 focus:border-electric focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-brief"
                      className="block text-xs font-normal tracking-[0.16em] text-charcoal/70 uppercase"
                    >
                      Project Context
                    </label>
                    <textarea
                      id="enquiry-brief"
                      rows={4}
                      value={brief}
                      onChange={(e) => setBrief(e.target.value)}
                      placeholder="Objectives, timeline, or technical scope."
                      className="mt-2 w-full resize-none border-b border-navy/20 bg-transparent py-2.5 text-sm font-light text-navy placeholder:text-charcoal/40 focus:border-electric focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full border border-navy bg-navy py-3.5 text-xs font-normal tracking-[0.18em] text-white uppercase transition-colors hover:border-electric hover:bg-electric focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric"
                  >
                    Prepare Project Brief
                  </button>
                </form>
              )}
            </div>

            <p className="mt-10 border-t border-navy/10 pt-5 text-xs font-light text-charcoal/60">
              Avorria &middot; Digital Growth, Digital Experiences, Intelligent Systems.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
