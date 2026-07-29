import {
  normalizeValue,
  normalizeForCompare,
  getUniqueOptions,
  matchesGeneralSearch,
  matchesCompanyFilter,
  matchesJobTitleFilter,
  applyMemberFilters,
} from "../landing_page/landing_page_armor/memberFilters";

const members = [
  { firstName: "Alice", lastName: "Chen", company: "Anote", title: "Founder / CEO" },
  { firstName: "Bob", lastName: "Diaz", company: " anote ", title: "Data Scientist" },
  { firstName: "Carol", lastName: "Evans", company: "OpenAI", title: "Research Engineer" },
  { firstName: "Dave", lastName: "Frank", company: "", title: "" },
  { firstName: "Erin", lastName: "Gomez", company: "OpenAI", title: "Founder & CEO" },
];

describe("normalizeValue / normalizeForCompare", () => {
  test("trims whitespace and preserves original casing for normalizeValue", () => {
    expect(normalizeValue("  Anote  ")).toBe("Anote");
    expect(normalizeValue(null)).toBe("");
    expect(normalizeValue(undefined)).toBe("");
  });

  test("normalizeForCompare lowercases and trims", () => {
    expect(normalizeForCompare("  Anote  ")).toBe("anote");
  });
});

describe("getUniqueOptions", () => {
  test("dedupes case/whitespace-insensitively, keeping first-seen casing", () => {
    const options = getUniqueOptions(members, "company");
    expect(options).toEqual(["Anote", "OpenAI"]);
  });

  test("excludes blank/null values", () => {
    const options = getUniqueOptions(members, "title");
    expect(options).not.toContain("");
    // Founder / CEO, Data Scientist, Research Engineer, Founder & CEO
    expect(options.length).toBe(4);
  });

  test("returns options sorted case-insensitively", () => {
    const options = getUniqueOptions(
      [{ company: "zeta" }, { company: "Alpha" }, { company: "beta" }],
      "company"
    );
    expect(options).toEqual(["Alpha", "beta", "zeta"]);
  });
});

describe("matchesGeneralSearch", () => {
  test("matches across name, company, and title", () => {
    expect(matchesGeneralSearch(members[0], "anote")).toBe(true);
    expect(matchesGeneralSearch(members[0], "chen")).toBe(true);
    expect(matchesGeneralSearch(members[0], "ceo")).toBe(true);
    expect(matchesGeneralSearch(members[0], "nomatch")).toBe(false);
  });

  test("empty query matches everything", () => {
    expect(matchesGeneralSearch(members[0], "")).toBe(true);
  });
});

describe("matchesCompanyFilter", () => {
  test("matches case-insensitively and trims whitespace", () => {
    expect(matchesCompanyFilter(members[0], "anote")).toBe(true);
    expect(matchesCompanyFilter(members[0], "ANOTE")).toBe(true);
    expect(matchesCompanyFilter(members[1], "Anote")).toBe(true); // " anote " stored value
  });

  test("does not fuzzy-match distinct company names", () => {
    expect(matchesCompanyFilter(members[2], "Open")).toBe(false); // "OpenAI" != "Open"
  });

  test("empty filter matches everything", () => {
    expect(matchesCompanyFilter(members[0], "")).toBe(true);
  });
});

describe("matchesJobTitleFilter", () => {
  test("keyword/contains matching for CEO variants", () => {
    expect(matchesJobTitleFilter(members[0], "CEO")).toBe(true); // Founder / CEO
    expect(matchesJobTitleFilter(members[4], "ceo")).toBe(true); // Founder & CEO
    expect(matchesJobTitleFilter(members[1], "CEO")).toBe(false); // Data Scientist
  });

  test("empty filter matches everything", () => {
    expect(matchesJobTitleFilter(members[0], "")).toBe(true);
  });
});

describe("applyMemberFilters", () => {
  test("combines search, company, and job title with AND semantics", () => {
    const result = applyMemberFilters(members, {
      query: "",
      company: "OpenAI",
      jobTitle: "CEO",
    });
    expect(result.map((m) => m.firstName)).toEqual(["Erin"]);
  });

  test("combines general search with company filter", () => {
    const result = applyMemberFilters(members, {
      query: "data",
      company: "Anote",
      jobTitle: "",
    });
    expect(result.map((m) => m.firstName)).toEqual(["Bob"]);
  });

  test("returns empty array when nothing matches", () => {
    const result = applyMemberFilters(members, {
      query: "",
      company: "Nonexistent Co",
      jobTitle: "",
    });
    expect(result).toEqual([]);
  });
});
