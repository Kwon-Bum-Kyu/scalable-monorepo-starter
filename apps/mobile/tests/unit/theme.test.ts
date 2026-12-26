import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { colors, fontWeight, radius, text } from "../../src/theme";

const design = readFileSync(
  resolve(__dirname, "../../../../DESIGN.md"),
  "utf8",
);

describe("theme", () => {
  it.each(Object.entries(colors))(
    "%s 토큰이 DESIGN.md의 값과 같다",
    (name, value) => {
      expect(design).toContain(`  ${name}: "${value}"`);
    },
  );

  it.each(Object.entries(radius))(
    "radius %s 토큰이 DESIGN.md의 값과 같다",
    (name, value) => {
      expect(design).toContain(`  ${name}: "${value}px"`);
    },
  );

  it.each(Object.entries(text))(
    "text-%s 토큰이 DESIGN.md의 값과 같다",
    (name, value) => {
      expect(design).toContain(
        `| \`--text-${name}\` | \`${value.fontSize}px\` |`,
      );
      expect(design).toContain(
        `| \`--text-${name}--line-height\` | \`${value.lineHeight}px\` |`,
      );
    },
  );

  it.each(Object.entries(fontWeight))(
    "font-%s 토큰이 DESIGN.md의 값과 같다",
    (name, value) => {
      expect(design).toContain(`| \`--font-weight-${name}\` | \`${value}\` |`);
    },
  );
});
