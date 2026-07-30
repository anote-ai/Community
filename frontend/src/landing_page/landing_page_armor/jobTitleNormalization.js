// Job-title normalization for the Members filter drawer.
//
// Goal: merge titles that differ only in punctuation/formatting (the SAME set
// of words joined differently), while never merging titles that use different
// words — even if they look related. Normalization is used only for grouping
// and filtering; the member's original stored title is never overwritten.
//
// How it works:
//   1. `cleanTitle`      — trims/collapses whitespace only. Never touches words.
//   2. `normalizeSeparators` — rewrites punctuation/word separators (&, +, ",",
//      the word "and") into a single canonical " / " separator. This is safe
//      to apply unconditionally because it only changes HOW words are joined,
//      never WHICH words are present — so "Product Manager" and
//      "Senior Product Manager" can never collide (different word sets),
//      but "Founder & CEO" and "Founder and CEO" correctly collapse to the
//      same separator-normalized string.
//   3. `jobTitleGroupKey` — lowercases the separator-normalized string. This
//      is the identity used for grouping/matching, so casing differences
//      ("CEO" vs "ceo") never produce duplicate groups.
//   4. CANONICAL_JOB_TITLE_MAP — an explicit, hand-maintained lookup from
//      group key -> preferred display label, for cases a generic separator
//      swap can't infer on its own (e.g. "Founder CEO" with no punctuation
//      at all still means the combined role). Add new rows here as new
//      equivalent variants are discovered in the data — each entry should
//      be a deliberate judgment call, not a pattern match.
//
// Explicitly NOT done here: substring matching, fuzzy/similarity merging, or
// collapsing distinct roles/seniority levels (e.g. "Product Manager" and
// "Senior Product Manager" are different word sets and are never merged).

export function cleanTitle(raw) {
  return (raw || "").toString().replace(/\s+/g, " ").trim();
}

const SEPARATOR_PATTERN = /\s*(?:&|\+|,)\s*/g;
const AND_PATTERN = /\s+and\s+/gi;
const REPEATED_SLASH_PATTERN = /(?:\s*\/\s*)+/g;

export function normalizeSeparators(raw) {
  const cleaned = cleanTitle(raw);
  if (!cleaned) return "";
  return cleaned
    .replace(SEPARATOR_PATTERN, " / ")
    .replace(AND_PATTERN, " / ")
    .replace(REPEATED_SLASH_PATTERN, " / ")
    .replace(/\s+/g, " ")
    .trim();
}

// Placeholder values people type instead of leaving the field blank —
// treated the same as blank/null for filter-option purposes. Checked against
// the raw cleaned string too (before separator normalization), since "N/A"
// would otherwise become "n / a" and no longer match "na".
const PLACEHOLDER_VALUES = new Set(["n/a", "na", "none", "null", "undefined", "-", "--", "."]);

export function jobTitleGroupKey(raw) {
  const rawLower = cleanTitle(raw).toLowerCase();
  if (PLACEHOLDER_VALUES.has(rawLower)) return "";
  const key = normalizeSeparators(raw).toLowerCase();
  return PLACEHOLDER_VALUES.has(key) ? "" : key;
}

// key (from jobTitleGroupKey) -> canonical display label.
// Each entry documents *why* it's an equivalence, not just a pattern.
export const CANONICAL_JOB_TITLE_MAP = {
  // Founder + CEO in any punctuation/order — same combined role.
  "founder / ceo": "Founder / CEO",
  "ceo / founder": "Founder / CEO",
  "founder ceo": "Founder / CEO", // bare space, no punctuation at all

  // Co-Founder is treated as its own distinct role from Founder (implies
  // multiple founders), so it gets its own canonical bucket rather than
  // merging into "Founder / CEO".
  "co-founder / ceo": "Co-Founder / CEO",
  "co-founder ceo": "Co-Founder / CEO",

  "president / ceo": "President / CEO",
  "president ceo": "President / CEO",
};

// Given a group key and a fallback display (typically the most common
// separator-normalized casing seen in the dataset for that key), return the
// label to show in the UI.
export function canonicalJobTitleDisplay(key, fallbackDisplay) {
  return CANONICAL_JOB_TITLE_MAP[key] || fallbackDisplay;
}
