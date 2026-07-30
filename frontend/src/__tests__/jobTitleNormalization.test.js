import {
  cleanTitle,
  normalizeSeparators,
  jobTitleGroupKey,
  canonicalJobTitleDisplay,
} from "../landing_page/landing_page_armor/jobTitleNormalization";

describe("cleanTitle", () => {
  test("trims and collapses whitespace only", () => {
    expect(cleanTitle("  Founder   /   CEO  ")).toBe("Founder / CEO");
    expect(cleanTitle(null)).toBe("");
    expect(cleanTitle(undefined)).toBe("");
  });
});

describe("normalizeSeparators", () => {
  test("collapses &, +, comma, and 'and' into a single canonical separator", () => {
    expect(normalizeSeparators("Founder & CEO")).toBe("Founder / CEO");
    expect(normalizeSeparators("Founder + CEO")).toBe("Founder / CEO");
    expect(normalizeSeparators("Founder and CEO")).toBe("Founder / CEO");
    expect(normalizeSeparators("Founder, CEO")).toBe("Founder / CEO");
    expect(normalizeSeparators("Founder / CEO")).toBe("Founder / CEO");
  });

  test("does not touch titles with no separators", () => {
    expect(normalizeSeparators("Product Manager")).toBe("Product Manager");
    expect(normalizeSeparators("Data Scientist")).toBe("Data Scientist");
  });

  test("does not merge different words just because they're related", () => {
    // These should remain distinguishable strings — normalizeSeparators only
    // rewrites separators, it never removes or substitutes words.
    expect(normalizeSeparators("Senior Product Manager")).toBe("Senior Product Manager");
    expect(normalizeSeparators("Product Marketing Manager")).toBe("Product Marketing Manager");
    expect(normalizeSeparators("Engineering Manager")).toBe("Engineering Manager");
  });
});

describe("jobTitleGroupKey", () => {
  test("groups equivalent CEO-title variants under the same key", () => {
    const key = jobTitleGroupKey("Founder / CEO");
    expect(jobTitleGroupKey("Founder & CEO")).toBe(key);
    expect(jobTitleGroupKey("Founder + CEO")).toBe(key);
    expect(jobTitleGroupKey("founder and ceo")).toBe(key);
    expect(jobTitleGroupKey("  FOUNDER   and   CEO  ")).toBe(key);
  });

  test("is case-insensitive", () => {
    expect(jobTitleGroupKey("Product Manager")).toBe(jobTitleGroupKey("PRODUCT MANAGER"));
    expect(jobTitleGroupKey("Product Manager")).toBe(jobTitleGroupKey("product manager"));
  });

  test("does NOT merge distinct seniority levels", () => {
    expect(jobTitleGroupKey("Product Manager")).not.toBe(jobTitleGroupKey("Senior Product Manager"));
  });

  test("does NOT merge distinct roles that share a word", () => {
    expect(jobTitleGroupKey("Product Manager")).not.toBe(jobTitleGroupKey("Product Marketing Manager"));
    expect(jobTitleGroupKey("Data Scientist")).not.toBe(jobTitleGroupKey("Data Engineer"));
    expect(jobTitleGroupKey("Engineer")).not.toBe(jobTitleGroupKey("Engineering Manager"));
  });

  test("does NOT merge a single role with a combined role sharing a word", () => {
    expect(jobTitleGroupKey("Founder")).not.toBe(jobTitleGroupKey("CEO"));
    expect(jobTitleGroupKey("CEO")).not.toBe(jobTitleGroupKey("Founder / CEO"));
    expect(jobTitleGroupKey("Founder")).not.toBe(jobTitleGroupKey("Founder / CEO"));
  });

  test("blank/null input yields an empty key", () => {
    expect(jobTitleGroupKey("")).toBe("");
    expect(jobTitleGroupKey(null)).toBe("");
    expect(jobTitleGroupKey("   ")).toBe("");
  });

  test("treats common placeholder values as blank", () => {
    expect(jobTitleGroupKey("N/A")).toBe("");
    expect(jobTitleGroupKey("na")).toBe("");
    expect(jobTitleGroupKey("None")).toBe("");
    expect(jobTitleGroupKey("-")).toBe("");
  });
});

describe("canonicalJobTitleDisplay", () => {
  test("returns the curated display for known equivalence groups", () => {
    expect(canonicalJobTitleDisplay(jobTitleGroupKey("Founder & CEO"), "whatever")).toBe("Founder / CEO");
    expect(canonicalJobTitleDisplay(jobTitleGroupKey("Founder CEO"), "whatever")).toBe("Founder / CEO");
  });

  test("falls back to the provided display when there is no explicit mapping", () => {
    expect(canonicalJobTitleDisplay(jobTitleGroupKey("Product Manager"), "Product Manager")).toBe(
      "Product Manager"
    );
  });
});
