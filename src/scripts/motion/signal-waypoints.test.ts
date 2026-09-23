import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const srcDir = fileURLToPath(new URL("../..", import.meta.url));
const pagesDir = fileURLToPath(new URL("../../pages", import.meta.url));

function waypointTop(className: string): number {
  const css = readFileSync(join(srcDir, "styles", "signal.css"), "utf8");
  const match = css.match(
    new RegExp(`\\.${className} \\{[^}]*top: ([0-9.]+)%;`),
  );
  if (!match) throw new Error(`Missing top value for ${className}`);
  return Number(match[1]);
}

describe("signal waypoint path", () => {
  it("keeps the homepage waypoints moving downward through proof", () => {
    const tops = [
      "signal-waypoint--hero-start",
      "signal-waypoint--stats",
    ].map(waypointTop);

    expect(tops).toEqual([...tops].sort((a, b) => a - b));
  });

  it("connects the hero directly to proof on the homepage", () => {
    const source = readFileSync(join(pagesDir, "index.astro"), "utf8");
    const chapters = [...source.matchAll(/data-chapter="([^"]+)"/g)].map((match) => match[1]);

    expect(chapters.slice(0, 2)).toEqual(["hero", "proof"]);
  });
});
