/**
 * Reactive commentary. Same dry register as the rest of the copy — these are
 * asides, not punchlines, and they're delivered by *behaviour* (how far you've
 * scrolled, how long you've stalled, how hard you're scrubbing) rather than by
 * slang. Keep them short: they render in a corner at 11px.
 */

/** Fires as scroll depth crosses each threshold. Must stay ascending by `at`. */
export const marginWhispers: Array<{ at: number; text: string }> = [
  { at: 0.08, text: "Good start. There's a fair amount of this." },
  { at: 0.18, text: "You're past the part I rewrote nine times." },
  { at: 0.3, text: "Still here. Noted, and appreciated." },
  { at: 0.42, text: "This is roughly where I'd have given up." },
  { at: 0.55, text: "Over halfway. No refunds on the time spent." },
  { at: 0.66, text: "At this point you know more about my stack than my family does." },
  { at: 0.78, text: "Nearly through. The good bit was somewhere behind you." },
  { at: 0.9, text: "Almost done. I'm as surprised as you are." },
];

/** Shown after a long stretch with no scroll input. */
export const idleQuips = [
  "Still there? Take your time. The page isn't going anywhere.",
  "The scroll has stopped. I'm choosing to read that as interest.",
  "Nothing's broken. You've just stopped moving.",
  "I'll wait. I've got nothing else running.",
  "This is the longest anyone has looked at this section. Congratulations.",
  "If you've walked away, this message will feel very strange later.",
];

/** Shown after several rapid direction reversals. */
export const rageQuips = [
  "Whatever you're looking for, it's probably below.",
  "Easy. The layout doesn't change if you scrub it.",
  "That's a lot of scrolling for one page.",
  "You've now scrolled past the same section four times. It's the same section.",
  "I built this to be read downward, but you do what you like.",
];

/** Shown once the bottom is reached. */
export const bottomQuips = [
  "That's everything. There is no secret extra section.",
  "You reached the end. That's more than I expected of anyone.",
  "End of the page. The contact form is genuinely the last thing.",
  "Done. You've now seen every decision I second-guessed.",
];

const UNITS: Array<{ metres: number; one: string; many: string }> = [
  { metres: 0.18, one: "banana", many: "bananas" },
  { metres: 5.5, one: "giraffe", many: "giraffes" },
  { metres: 11, one: "London bus", many: "London buses" },
  { metres: 25, one: "blue whale", many: "blue whales" },
  { metres: 105, one: "football pitch", many: "football pitches" },
];

/**
 * Turns a raw scroll distance into an absurd but honest physical comparison.
 * Pure and deterministic — safe to render on the server.
 *
 * CSS pixels are defined at 96 per inch, so 1 metre ≈ 3779.5px.
 */
export function describeDistance(px: number): string {
  const metres = px / 3779.5;
  if (metres <= 0) return "no distance at all";

  // Largest unit that still yields a number worth saying out loud.
  let chosen = UNITS[0];
  for (const unit of UNITS) {
    if (metres / unit.metres >= 1.2) chosen = unit;
  }

  const count = metres / chosen.metres;
  const shown = count < 10 ? Math.round(count * 10) / 10 : Math.round(count);
  const label = shown === 1 ? chosen.one : chosen.many;
  return `about ${shown} ${label}`;
}
