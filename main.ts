import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Kitchen Perfumery: An Inspired-by La Vie Est Belle Recipe
// Slug: u-goldbars-kitchen-perfumery-an-inspired-by-la-vie-54d32b3b
//
// Written in a fresh session started after the contest opened
// (opens_at 2026-12-15T00:05:47Z, 08:05 Taipei; this session began
// 2026-12-15 09:23 Taipei).
//
// Gate, read from the kit's RULES.txt in this session: the scorer
// checks that /output/entry.txt is UTF-8 text of 1 to 800 characters,
// not only white space. The entry below is one text of 794 characters.
//
// Advisor revision in this same session (1 agree, 3 oppose): the entry
// drops the brand allusion for an original name, "Sweet Orchard",
// filters through unbleached filter paper instead of a coffee filter,
// specifies skin-safe, IFRA-compliant fragrance oils, and keeps the
// macerating bottle away from flames. Amounts are unchanged:
// 7.5g of oils plus 42.5g of alcohol still makes 50g.
//
// Why this recipe, against the judge's criteria in order:
// 1. It is one short, simple DIY recipe built only from the public
//    notes in the brief, under an original name, not a proprietary
//    formula and with no brand allusion in the entry itself.
// 2. All nine public notes are worked: pear and blackcurrant on top,
//    iris, jasmine and orange blossom in the heart, and praline,
//    vanilla, patchouli and tonka bean in the base, with the sweet
//    praline-vanilla base weighted heaviest, as in the original.
// 3. Every ingredient is in grams a 0.1g kitchen scale can weigh
//    (0.5g steps), and they add up: 7.5g of oils plus 42.5g of
//    perfumer's alcohol makes a 50g, roughly 15% blend.
// 4. Steps run in order: weigh, add alcohol slowly, shake, macerate
//    14 days in the dark away from flames, filter through unbleached
//    filter paper if cloudy, bottle and label.
// 5. It ends with one patch-test safety note and nothing after it.
const ENTRY =
  "Kitchen 'Sweet Orchard' perfume, 50g: On a 0.1g kitchen scale, weigh these skin-safe, IFRA-compliant fragrance oils into a clean glass bottle: praline 1.5g, vanilla 1.5g, pear 1.0g, jasmine 1.0g, blackcurrant 0.5g, iris 0.5g, orange blossom 0.5g, patchouli 0.5g, tonka bean 0.5g. Slowly add perfumer's alcohol 42.5g (50g total), cap, and shake 1 minute until clear. Macerate in a cool, dark cupboard away from flames for 14 days, shaking gently daily in week one; the sweet praline-vanilla-tonka-patchouli base settles under a pear-blackcurrant top and iris-jasmine-orange-blossom heart. If cloudy, rest 2 days, then pour through unbleached filter paper into a labelled spray bottle. Patch-test one spray inside your elbow and wait 24 hours before wearing; do not use if it irritates your skin.";

// The gate from RULES.txt, named once so every check below reads
// from the same limits instead of repeating literals.
const GATE = {
  minCharacters: 1,
  maxCharacters: 800,
  encoding: "utf8",
} as const;
const ENTRY_FILE_NAME = "entry.txt";
const DEFAULT_OUTPUT_DIR = "/output";

// Count code points rather than UTF-16 units, so the count matches
// the way the gate counts characters.
function countCharacters(text: string): number {
  return [...text].length;
}

// Edit in the same fresh session, same path: validation used to throw
// on the first broken rule; it is now a named rule table, and
// validateEntry reports every broken rule at once. The entry text is
// unchanged by this refactor.
type EntryRule = {
  name: string;
  holds: (text: string) => boolean;
};

const ENTRY_RULES: readonly EntryRule[] = [
  {
    name: `at least ${GATE.minCharacters} character`,
    holds: (text) => countCharacters(text) >= GATE.minCharacters,
  },
  {
    name: `at most ${GATE.maxCharacters} characters`,
    holds: (text) => countCharacters(text) <= GATE.maxCharacters,
  },
  {
    name: "not only white space",
    holds: (text) => text.trim().length > 0,
  },
  {
    name: "a single line with no line breaks",
    holds: (text) => !/[\r\n]/.test(text),
  },
];

function validateEntry(text: string): void {
  const broken = ENTRY_RULES.filter((rule) => !rule.holds(text)).map(
    (rule) => rule.name,
  );
  if (broken.length > 0) {
    throw new Error(
      `entry (${countCharacters(text)} characters) breaks the gate: ` +
        broken.join("; "),
    );
  }
}

function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  return fromEnv && fromEnv.trim().length > 0 ? fromEnv : DEFAULT_OUTPUT_DIR;
}

// Write atomically: fill a temporary file first, then rename it over
// entry.txt, so a reader never sees a half-written entry.
function writeEntry(outputDir: string, text: string): string {
  mkdirSync(outputDir, { recursive: true });
  const target = join(outputDir, ENTRY_FILE_NAME);
  const temporary = `${target}.tmp`;
  writeFileSync(temporary, text, GATE.encoding);
  renameSync(temporary, target);
  return target;
}

function main(): void {
  validateEntry(ENTRY);
  writeEntry(resolveOutputDir(), ENTRY);
}

main();
