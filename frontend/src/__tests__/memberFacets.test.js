import { computeMemberView, companyGroupKey, memberJobTitleGroupKey } from "../landing_page/landing_page_armor/memberFacets";
import { jobTitleGroupKey } from "../landing_page/landing_page_armor/jobTitleNormalization";

function m(firstName, company, title) {
  return { firstName, lastName: "Test", company, title, linkedin: "" };
}

const members = [
  m("Alice", "Anote", "Founder / CEO"),
  m("Bob", " anote ", "Data Scientist"), // dup company, different case/whitespace
  m("Carol", "OpenAI", "Founder & CEO"), // equivalent title, different company
  m("Dave", "OpenAI", "Research Engineer"),
  m("Erin", "", ""), // blank company/title — must be excluded from facets
  m("Frank", "Google", "Product Manager"),
  m("Grace", "Google", "Senior Product Manager"), // distinct seniority — must not merge
];

describe("computeMemberView — facet building", () => {
  test("builds company facets across the full dataset with blank values excluded", () => {
    const { companyFacets } = computeMemberView(members, {});
    const values = companyFacets.map((f) => f.display);
    expect(values).toEqual(expect.arrayContaining(["Anote", "OpenAI", "Google"]));
    expect(values).not.toContain("");
  });

  test("treats N/A-style placeholder values as blank, excluding them from options", () => {
    const withPlaceholders = [
      ...members,
      m("Henry", "N/A", "Engineer"),
      m("Ivy", "n/a", "NA"),
    ];
    const { companyFacets, jobTitleFacets } = computeMemberView(withPlaceholders, {});
    expect(companyFacets.some((f) => f.display.toLowerCase() === "n/a")).toBe(false);
    expect(jobTitleFacets.some((f) => f.display.toLowerCase() === "na")).toBe(false);
  });

  test("dedupes company casing/whitespace but keeps the combined count", () => {
    const { companyFacets } = computeMemberView(members, {});
    const anote = companyFacets.find((f) => f.key === companyGroupKey("Anote"));
    expect(anote.count).toBe(2); // Alice + Bob
  });

  test("does not merge distinct seniority levels in job title facets", () => {
    const { jobTitleFacets } = computeMemberView(members, {});
    const pm = jobTitleFacets.find((f) => f.display === "Product Manager");
    const seniorPm = jobTitleFacets.find((f) => f.display === "Senior Product Manager");
    expect(pm.count).toBe(1);
    expect(seniorPm.count).toBe(1);
  });

  test("merges equivalent job-title formatting into one canonical group with combined count", () => {
    const { jobTitleFacets } = computeMemberView(members, {});
    const ceoGroup = jobTitleFacets.find((f) => f.display === "Founder / CEO");
    expect(ceoGroup.count).toBe(2); // Alice ("Founder / CEO") + Carol ("Founder & CEO")
  });
});

describe("computeMemberView — filtering (AND across sections, OR within a section)", () => {
  test("filters by a single selected company", () => {
    const { filteredMembers } = computeMemberView(members, {
      selectedCompanyKeys: [companyGroupKey("Anote")],
    });
    expect(filteredMembers.map((x) => x.firstName).sort()).toEqual(["Alice", "Bob"]);
  });

  test("OR logic within the company section", () => {
    const { filteredMembers } = computeMemberView(members, {
      selectedCompanyKeys: [companyGroupKey("Anote"), companyGroupKey("Google")],
    });
    expect(filteredMembers.map((x) => x.firstName).sort()).toEqual(["Alice", "Bob", "Frank", "Grace"]);
  });

  test("AND logic between company and job title sections", () => {
    const { filteredMembers } = computeMemberView(members, {
      selectedCompanyKeys: [companyGroupKey("OpenAI")],
      selectedJobTitleKeys: [jobTitleGroupKey("Founder / CEO")],
    });
    expect(filteredMembers.map((x) => x.firstName)).toEqual(["Carol"]);
  });

  test("combines filters with the general search", () => {
    const { filteredMembers } = computeMemberView(members, {
      query: "data",
      selectedCompanyKeys: [companyGroupKey("Anote")],
    });
    expect(filteredMembers.map((x) => x.firstName)).toEqual(["Bob"]);
  });
});

describe("computeMemberView — faceted counts respect other active filters", () => {
  test("company counts respect the selected job title (not the company selection itself)", () => {
    const { companyFacets } = computeMemberView(members, {
      selectedJobTitleKeys: [jobTitleGroupKey("Founder / CEO")],
    });
    const anote = companyFacets.find((f) => f.key === companyGroupKey("Anote"));
    const openai = companyFacets.find((f) => f.key === companyGroupKey("OpenAI"));
    const google = companyFacets.find((f) => f.key === companyGroupKey("Google"));
    expect(anote.count).toBe(1); // only Alice has "Founder / CEO" at Anote
    expect(openai.count).toBe(1); // only Carol
    expect(google).toBeUndefined(); // no Google member has that title, and it's not selected
  });

  test("job title counts respect the selected company (not the job title selection itself)", () => {
    const { jobTitleFacets } = computeMemberView(members, {
      selectedCompanyKeys: [companyGroupKey("Google")],
    });
    const pm = jobTitleFacets.find((f) => f.display === "Product Manager");
    const seniorPm = jobTitleFacets.find((f) => f.display === "Senior Product Manager");
    const ceo = jobTitleFacets.find((f) => f.display === "Founder / CEO");
    expect(pm.count).toBe(1);
    expect(seniorPm.count).toBe(1);
    expect(ceo).toBeUndefined();
  });

  test("a selected option remains visible (with count 0) even if another filter zeroes it out", () => {
    const { companyFacets } = computeMemberView(members, {
      selectedCompanyKeys: [companyGroupKey("Google")],
      selectedJobTitleKeys: [jobTitleGroupKey("Founder / CEO")], // no Google member has this title
    });
    const google = companyFacets.find((f) => f.key === companyGroupKey("Google"));
    expect(google).toBeDefined();
    expect(google.count).toBe(0);
  });
});

describe("memberJobTitleGroupKey", () => {
  test("derives the same key as jobTitleGroupKey for a member's raw title", () => {
    const member = m("X", "Y", "Founder & CEO");
    expect(memberJobTitleGroupKey(member)).toBe(jobTitleGroupKey("Founder & CEO"));
  });
});
