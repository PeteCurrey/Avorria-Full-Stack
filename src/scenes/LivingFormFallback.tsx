"use client";

export function LivingFormFallback() {
  return (
    <div
      className="flex h-full w-full items-center justify-center"
      aria-label="Avorria Living Form architectural sculpture preview"
    >
      <div className="relative h-40 w-40 border border-navy/15 sm:h-52 sm:w-52">
        <div className="absolute inset-5 border border-electric/35" />
        <div className="absolute top-1/2 left-1/2 h-20 w-px -translate-x-1/2 -translate-y-1/2 bg-navy/35" />
        <div className="absolute top-5 right-5 h-2 w-2 rounded-full bg-accent" />
      </div>
    </div>
  );
}
