import React, { useEffect, useRef } from "react";
import FilterSection from "./FilterSection";
import useFocusTrap from "../../util/useFocusTrap";

export default function FilterDrawer({
  isOpen,
  onClose,
  onClearAll,
  hasActiveFilters,
  companyFacets,
  jobTitleFacets,
  selectedCompanyKeys,
  selectedJobTitleKeys,
  onToggleCompany,
  onToggleJobTitle,
}) {
  const panelRef = useRef(null);
  useFocusTrap(panelRef, isOpen);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Filter members"
        className="absolute top-0 right-0 h-full w-full sm:w-[420px] bg-gray-900 border-l border-gray-700 shadow-2xl flex flex-col"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-700">
          <h2 className="text-lg font-bold text-white">Filters</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="text-gray-400 hover:text-white text-xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5">
          <FilterSection
            title="Company"
            searchPlaceholder="Search companies…"
            options={companyFacets}
            selectedKeys={selectedCompanyKeys}
            onToggle={onToggleCompany}
          />
          <FilterSection
            title="Job Title"
            searchPlaceholder="Search job titles…"
            options={jobTitleFacets}
            selectedKeys={selectedJobTitleKeys}
            onToggle={onToggleJobTitle}
          />
        </div>

        <div className="flex items-center justify-between gap-3 px-5 py-4 border-t border-gray-700">
          <button
            type="button"
            onClick={onClearAll}
            disabled={!hasActiveFilters}
            className={
              hasActiveFilters
                ? "px-4 py-2 rounded-md border border-gray-600 bg-gray-800 text-white text-sm font-semibold hover:bg-blue-500 transition"
                : "px-4 py-2 rounded-md border border-gray-700 bg-gray-800 text-gray-500 text-sm font-semibold cursor-not-allowed"
            }
          >
            Clear all
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
