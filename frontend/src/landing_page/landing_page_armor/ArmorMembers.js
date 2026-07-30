import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import classNames from "classnames";
import SEO from "../../util/SEO";
import ShareButton from "./ShareButton";
import FilterDrawer from "./FilterDrawer";
import useDebouncedValue from "../../util/useDebouncedValue";
import {
  computeMemberView,
  companyGroupKey,
  memberJobTitleGroupKey,
  normalizeValue,
} from "./memberFacets";
import { normalizeSeparators, jobTitleGroupKey } from "./jobTitleNormalization";

const SHEET_ID = "1IREd2vCxo7rDGOoDUYtzoywVGLqqUFCsu3qGsA0HsMc";
const API_KEY = "AIzaSyCjxXVDGAolugKgrTXpJ0HmAjL0lLxLN1E";
const SHEET_NAME = "Sheet-1";

function parseCsvParam(searchParams, name) {
  const raw = searchParams.get(name);
  if (!raw) return [];
  return raw
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

function parsePageParam(searchParams) {
  const raw = parseInt(searchParams.get("page"), 10);
  return Number.isFinite(raw) && raw >= 1 ? raw : 1;
}

// Resolves the display label for a selected key, checking the current facet
// list first and falling back to a fresh lookup against the full dataset.
// Computed synchronously during render (not via effect) so URL/chip labels
// never show a raw internal key, even on the very first render after a
// URL-hydrated filter selection.
function displayForKey(key, facets, members, kind) {
  const found = facets.find((f) => f.key === key);
  if (found) return found.display;
  const match = members.find((m) =>
    kind === "company" ? companyGroupKey(m.company) === key : memberJobTitleGroupKey(m) === key
  );
  if (match) return kind === "company" ? normalizeValue(match.company) : normalizeSeparators(match.title);
  return key;
}

function ArmorMembers() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [rawQuery, setRawQuery] = useState(() => searchParams.get("search") || "");
  const [selectedCompanyKeys, setSelectedCompanyKeys] = useState(() =>
    parseCsvParam(searchParams, "company").map((v) => companyGroupKey(v))
  );
  const [selectedJobTitleKeys, setSelectedJobTitleKeys] = useState(() =>
    parseCsvParam(searchParams, "jobTitle").map((v) => jobTitleGroupKey(v))
  );
  const [page, setPage] = useState(() => parsePageParam(searchParams));
  const pageSize = 10;

  const debouncedQuery = useDebouncedValue(rawQuery, 250);
  const isFirstFilterRun = useRef(true);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${encodeURIComponent(SHEET_NAME)}?key=${API_KEY}`;
        const res = await fetch(url, { signal: controller.signal });
        const data = await res.json();

        if (!data.values || data.values.length < 2) {
          throw new Error("No data found in sheet");
        }

        const headers = data.values[0];
        const rows = data.values.slice(1);

        const parsed = rows.map((row) => {
          const obj = {};
          headers.forEach((header, idx) => {
            obj[header] = row[idx] || "";
          });
          return {
            firstName: obj["First Name"] || "",
            lastName: obj["Last Name"] || "",
            company: obj["Company Name"] || "",
            title: obj["Job Title"] || "",
            linkedin: obj["LinkedIn"] || "",
          };
        });

        setMembers(parsed);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    return () => controller.abort();
  }, []);

  const { filteredMembers, companyFacets, jobTitleFacets } = useMemo(
    () =>
      computeMemberView(members, {
        query: debouncedQuery,
        selectedCompanyKeys,
        selectedJobTitleKeys,
      }),
    [members, debouncedQuery, selectedCompanyKeys, selectedJobTitleKeys]
  );

  const pages = Math.ceil(filteredMembers.length / pageSize);
  const slice = filteredMembers.slice((page - 1) * pageSize, page * pageSize);

  const activeFilterCount = selectedCompanyKeys.length + selectedJobTitleKeys.length;
  const hasActiveFilters = activeFilterCount > 0;

  const selectedCompanyChips = useMemo(
    () => selectedCompanyKeys.map((key) => ({ key, display: displayForKey(key, companyFacets, members, "company") })),
    [selectedCompanyKeys, companyFacets, members]
  );
  const selectedJobTitleChips = useMemo(
    () => selectedJobTitleKeys.map((key) => ({ key, display: displayForKey(key, jobTitleFacets, members, "jobTitle") })),
    [selectedJobTitleKeys, jobTitleFacets, members]
  );

  // Reset to page 1 whenever a filter changes — but not on the initial mount,
  // where `page` may have been hydrated from the URL.
  useEffect(() => {
    if (isFirstFilterRun.current) {
      isFirstFilterRun.current = false;
      return;
    }
    setPage(1);
  }, [debouncedQuery, selectedCompanyKeys, selectedJobTitleKeys]);

  // Clamp page into range once the filtered dataset (and therefore `pages`)
  // is known, e.g. a shared URL with ?page=999 against a narrower filter.
  useEffect(() => {
    if (pages > 0 && page > pages) {
      setPage(pages);
    }
  }, [pages, page]);

  // Keep the URL in sync with search/filters/page, omitting empty params.
  // Skipped while the dataset hasn't loaded yet — before then, facet display
  // labels for URL-hydrated selections can't be resolved, so syncing early
  // would briefly overwrite the URL with a lower-quality fallback (the raw
  // internal key) instead of the proper display casing.
  useEffect(() => {
    if (loading) return;
    const params = {};
    if (debouncedQuery) params.search = debouncedQuery;
    if (selectedCompanyChips.length > 0) {
      params.company = selectedCompanyChips.map((c) => c.display).join(",");
    }
    if (selectedJobTitleChips.length > 0) {
      params.jobTitle = selectedJobTitleChips.map((c) => c.display).join(",");
    }
    if (page > 1) params.page = String(page);
    setSearchParams(params, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery, selectedCompanyChips, selectedJobTitleChips, page, loading]);

  const toggleCompany = (key) => {
    setSelectedCompanyKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };
  const toggleJobTitle = (key) => {
    setSelectedJobTitleKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const clearAllFilters = () => {
    setRawQuery("");
    setSelectedCompanyKeys([]);
    setSelectedJobTitleKeys([]);
  };

  if (loading) return <div className="p-4 text-gray-300">Loading...</div>;
  if (error) return <div className="p-4 text-red-500">Error: {error}</div>;

  return (
    <div className="bg-gray-900 mb-20 px-8 pt-10">
      <SEO
        title="Members"
        description="Browse and connect with AI builders, researchers, founders, and operators across the Anote community."
        path="/community/members"
      />

      <div className="flex flex-col mb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 space-y-4 sm:space-y-0">
          <h1 className="text-3xl font-bold text-white">Community Members</h1>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
          <label htmlFor="member-search" className="sr-only">
            Search members
          </label>
          <input
            id="member-search"
            type="text"
            placeholder="Search members…"
            aria-label="Search members"
            value={rawQuery}
            onChange={(e) => setRawQuery(e.target.value)}
            className="w-full sm:w-72 px-4 py-2 rounded-md bg-gray-800 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={isDrawerOpen}
            aria-label={
              activeFilterCount > 0
                ? `Open filters, ${activeFilterCount} active`
                : "Open filters"
            }
            className={classNames(
              "px-4 py-2 rounded-md border text-sm font-semibold whitespace-nowrap transition",
              hasActiveFilters
                ? "bg-blue-600 border-blue-500 text-white hover:bg-blue-500"
                : "bg-gray-800 border-gray-600 text-white hover:bg-blue-500"
            )}
          >
            {hasActiveFilters ? `Filter (${activeFilterCount})` : "Filter"}
          </button>
        </div>

        {(selectedCompanyChips.length > 0 || selectedJobTitleChips.length > 0) && (
          <div className="flex flex-wrap gap-2" aria-label="Active filters">
            {selectedCompanyChips.map((chip) => (
              <button
                key={`company-${chip.key}`}
                type="button"
                onClick={() => toggleCompany(chip.key)}
                aria-label={`Remove Company filter: ${chip.display}`}
                className="flex items-center gap-1 px-3 py-1 rounded-full bg-blue-900/40 border border-blue-500 text-blue-200 text-xs"
              >
                Company: {chip.display} <span aria-hidden="true">×</span>
              </button>
            ))}
            {selectedJobTitleChips.map((chip) => (
              <button
                key={`jobtitle-${chip.key}`}
                type="button"
                onClick={() => toggleJobTitle(chip.key)}
                aria-label={`Remove Job Title filter: ${chip.display}`}
                className="flex items-center gap-1 px-3 py-1 rounded-full bg-blue-900/40 border border-blue-500 text-blue-200 text-xs"
              >
                Job Title: {chip.display} <span aria-hidden="true">×</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <FilterDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onClearAll={clearAllFilters}
        hasActiveFilters={hasActiveFilters}
        companyFacets={companyFacets}
        jobTitleFacets={jobTitleFacets}
        selectedCompanyKeys={selectedCompanyKeys}
        selectedJobTitleKeys={selectedJobTitleKeys}
        onToggleCompany={toggleCompany}
        onToggleJobTitle={toggleJobTitle}
      />

      {filteredMembers.length === 0 ? (
        <div className="w-full max-w-7xl mx-auto rounded-lg border border-gray-700 bg-gray-800 px-6 py-10 text-center text-gray-300">
          <p>No members match the selected filters.</p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="mt-4 px-4 py-2 rounded-md bg-gray-700 border border-gray-600 text-white text-sm hover:bg-blue-500 transition"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="w-full max-w-7xl mx-auto shadow-md sm:rounded-lg overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-400">
            <thead className="text-xs uppercase bg-gray-700 text-gray-400">
              <tr>
                <th className="px-3 py-3 w-1/6 break-words">First Name</th>
                <th className="px-3 py-3 w-1/6 break-words">Last Name</th>
                <th className="px-3 py-3 w-1/6 break-words">Company</th>
                <th className="px-3 py-3 w-1/6 break-words">Job Title</th>
                <th className="px-3 py-3 w-1/6 break-words">LinkedIn</th>
                <th className="px-3 py-3 w-1/6 break-words">Share</th>
              </tr>
            </thead>
            <tbody>
              {slice.map((member, i) => (
                <tr key={i} className="border-b bg-gray-800 border-gray-700 hover:bg-gray-600">
                  <td className="px-3 py-2 whitespace-normal">{member.firstName}</td>
                  <td className="px-3 py-2 whitespace-normal">{member.lastName}</td>
                  <td className="px-3 py-2 whitespace-normal">{member.company}</td>
                  <td className="px-3 py-2 whitespace-normal">{member.title}</td>
                  <td className="px-3 py-2 whitespace-normal">
                    {member.linkedin ? (
                      <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
                        View ↗
                      </a>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <ShareButton
                      title={`${member.firstName} ${member.lastName}`}
                      description={`${member.title}${member.company ? ` at ${member.company}` : ""}`}
                      url={`${window.location.origin}/members`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filteredMembers.length > 0 && (
        <div className="mt-6 flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
          <div className="text-sm text-gray-400">
            Showing {filteredMembers.length} member{filteredMembers.length === 1 ? "" : "s"}
          </div>

          {pages > 1 && (
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                aria-label="Previous page"
                className={classNames(
                  "px-3 py-2 rounded-md border text-lg",
                  page === 1
                    ? "bg-gray-700 border-gray-600 text-gray-400 cursor-not-allowed"
                    : "bg-gray-800 border-gray-600 hover:bg-blue-500 hover:text-white transition"
                )}
                disabled={page === 1}
              >
                ←
              </button>

              <div className="flex items-center space-x-2">
                <label htmlFor="member-page" className="text-gray-300 text-sm">
                  Page
                </label>
                <input
                  id="member-page"
                  type="number"
                  aria-label="Current page"
                  value={page}
                  onChange={(e) => {
                    let val = parseInt(e.target.value);
                    if (!isNaN(val) && val >= 1 && val <= pages) {
                      setPage(val);
                    }
                  }}
                  className="w-16 text-center py-1 px-2 rounded-md bg-gray-800 border border-gray-600 text-white"
                />
                <span className="text-gray-300 text-sm">of {pages}</span>
              </div>

              <button
                onClick={() => setPage((prev) => Math.min(prev + 1, pages))}
                aria-label="Next page"
                className={classNames(
                  "px-3 py-2 rounded-md border text-lg",
                  page === pages
                    ? "bg-gray-700 border-gray-600 text-gray-400 cursor-not-allowed"
                    : "bg-gray-800 border-gray-600 hover:bg-blue-500 hover:text-white transition"
                )}
                disabled={page === pages}
              >
                →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ArmorMembers;
