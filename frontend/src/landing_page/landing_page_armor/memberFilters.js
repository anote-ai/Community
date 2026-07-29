// Pure helpers for the Members page search + Company/Job Title filters.
// Kept framework-free so they can be unit tested without rendering React.

export function normalizeValue(value) {
  return (value || "").toString().trim();
}

export function normalizeForCompare(value) {
  return normalizeValue(value).toLowerCase();
}

// Unique, sorted, blank-free option list for a given member field (e.g. "company" or "title").
// Dedupes case-insensitively/whitespace-insensitively, keeping the first-seen casing as the label.
export function getUniqueOptions(members, field) {
  const seen = new Map();
  members.forEach((member) => {
    const raw = normalizeValue(member[field]);
    if (!raw) return;
    const key = raw.toLowerCase();
    if (!seen.has(key)) {
      seen.set(key, raw);
    }
  });
  return Array.from(seen.values()).sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: "base" })
  );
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

// Company: exact match after trim + case-fold. Never fuzzy-merges distinct company names.
export function matchesCompanyFilter(member, company) {
  const target = normalizeForCompare(company);
  if (!target) return true;
  return normalizeForCompare(member.company) === target;
}

// Job Title: case-insensitive "contains" so "CEO" matches "Founder / CEO", "Founder & CEO", etc.
export function matchesJobTitleFilter(member, jobTitle) {
  const target = normalizeForCompare(jobTitle);
  if (!target) return true;
  return normalizeForCompare(member.title).includes(target);
}

export function applyMemberFilters(members, { query, company, jobTitle } = {}) {
  return members.filter(
    (member) =>
      matchesGeneralSearch(member, query) &&
      matchesCompanyFilter(member, company) &&
      matchesJobTitleFilter(member, jobTitle)
  );
}
