// Pure filtering + faceted-count engine for the Members page.
//
// The whole member dataset is already loaded into the browser in one shot
// (see ArmorMembers.js), so all of this runs against the complete dataset,
// not just the currently visible page.
import { jobTitleGroupKey, normalizeSeparators, canonicalJobTitleDisplay } from "./jobTitleNormalization";

export function normalizeValue(value) {
  return (value || "").toString().trim();
}

export function normalizeForCompare(value) {
  return normalizeValue(value).toLowerCase();
}

export function matchesGeneralSearch(member, query) {
  const q = normalizeForCompare(query);
  if (!q) return true;
  return (
    normalizeForCompare(member.firstName).includes(q) ||
    normalizeForCompare(member.lastName).includes(q) ||
    normalizeForCompare(member.company).includes(q) ||
    normalizeForCompare(member.title).includes(q)
  );
}

// Placeholder values people type instead of leaving the field blank —
// treated the same as blank/null for filter-option purposes.
const PLACEHOLDER_VALUES = new Set(["n/a", "na", "none", "null", "undefined", "-", "--", "."]);

export function companyGroupKey(rawCompany) {
  const normalized = normalizeForCompare(rawCompany);
  return PLACEHOLDER_VALUES.has(normalized) ? "" : normalized;
}

export function memberJobTitleGroupKey(member) {
  return jobTitleGroupKey(member.title);
}

// Builds { key -> count } style facet groups from a list of members, using
// caller-supplied key/display functions. Shared by company and job-title
// faceting so the "pick the most common casing as the display label" logic
// isn't duplicated.
function buildFacetGroups(members, { getKey, getDisplayCandidate, getCanonicalDisplay }) {
  const keyToVariantCounts = new Map(); // key -> Map(displayVariant -> count)

  members.forEach((member) => {
    const key = getKey(member);
    if (!key) return;
    const variant = getDisplayCandidate(member);
    if (!keyToVariantCounts.has(key)) {
      keyToVariantCounts.set(key, new Map());
    }
    const variantCounts = keyToVariantCounts.get(key);
    variantCounts.set(variant, (variantCounts.get(variant) || 0) + 1);
  });

  const groups = [];
  keyToVariantCounts.forEach((variantCounts, key) => {
    let bestVariant = null;
    let bestCount = -1;
    let total = 0;
    variantCounts.forEach((count, variant) => {
      total += count;
      if (count > bestCount) {
        bestCount = count;
        bestVariant = variant;
      }
    });
    const display = getCanonicalDisplay ? getCanonicalDisplay(key, bestVariant) : bestVariant;
    groups.push({ key, display, count: total });
  });

  return groups;
}

function buildCompanyGroups(members) {
  return buildFacetGroups(members, {
    getKey: (m) => companyGroupKey(m.company),
    getDisplayCandidate: (m) => normalizeValue(m.company),
  });
}

function buildJobTitleGroups(members) {
  return buildFacetGroups(members, {
    getKey: (m) => memberJobTitleGroupKey(m),
    getDisplayCandidate: (m) => normalizeSeparators(m.title),
    getCanonicalDisplay: canonicalJobTitleDisplay,
  });
}

function sortFacetGroups(groups) {
  return [...groups].sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.display.localeCompare(b.display, undefined, { sensitivity: "base" });
  });
}

// Selected values are matched against members via each group's key, so
// selections stay correct regardless of the exact display casing.
function memberMatchesSelection(memberKey, selectedKeys) {
  if (!selectedKeys || selectedKeys.length === 0) return true;
  return selectedKeys.includes(memberKey);
}

// Computes the filtered member list plus faceted Company/Job Title option
// lists in one pass. Facets are computed against "every other active filter
// except the section's own selection" (standard faceted-search behavior),
// and any currently-selected value is kept visible even if its count under
// the other filters drops to zero.
export function computeMemberView(members, { query, selectedCompanyKeys = [], selectedJobTitleKeys = [] } = {}) {
  const searchFiltered = members.filter((m) => matchesGeneralSearch(m, query));

  const companyFacetBase = searchFiltered.filter((m) =>
    memberMatchesSelection(memberJobTitleGroupKey(m), selectedJobTitleKeys)
  );
  const jobTitleFacetBase = searchFiltered.filter((m) =>
    memberMatchesSelection(companyGroupKey(m.company), selectedCompanyKeys)
  );

  let companyFacets = sortFacetGroups(buildCompanyGroups(companyFacetBase));
  let jobTitleFacets = sortFacetGroups(buildJobTitleGroups(jobTitleFacetBase));

  companyFacets = companyFacets.filter(
    (g) => g.count > 0 || selectedCompanyKeys.includes(g.key)
  );
  jobTitleFacets = jobTitleFacets.filter(
    (g) => g.count > 0 || selectedJobTitleKeys.includes(g.key)
  );

  // A selected value might not appear at all in the current facet base
  // (e.g. its count truly is zero and it wasn't in buildCompanyGroups because
  // no member in companyFacetBase has that company). Backfill it from the
  // FULL dataset so it never silently disappears from the panel.
  companyFacets = backfillMissingSelections(companyFacets, selectedCompanyKeys, buildCompanyGroups(members));
  jobTitleFacets = backfillMissingSelections(jobTitleFacets, selectedJobTitleKeys, buildJobTitleGroups(members));

  const filteredMembers = searchFiltered.filter(
    (m) =>
      memberMatchesSelection(companyGroupKey(m.company), selectedCompanyKeys) &&
      memberMatchesSelection(memberJobTitleGroupKey(m), selectedJobTitleKeys)
  );

  return { filteredMembers, companyFacets, jobTitleFacets };
}

function backfillMissingSelections(facets, selectedKeys, fullDatasetGroups) {
  const present = new Set(facets.map((f) => f.key));
  const missing = selectedKeys.filter((key) => !present.has(key));
  if (missing.length === 0) return facets;

  const fullByKey = new Map(fullDatasetGroups.map((g) => [g.key, g]));
  const backfilled = missing.map((key) => {
    const known = fullByKey.get(key);
    return known ? { ...known, count: 0 } : { key, display: key, count: 0 };
  });
  return sortFacetGroups([...facets, ...backfilled]);
}
