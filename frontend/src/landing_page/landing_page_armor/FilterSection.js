import React, { useId, useMemo, useState } from "react";

// One collapsible section of the filter drawer (Company or Job Title):
// a search-within box plus a scrollable list of checkboxes with counts.
export default function FilterSection({
  title,
  searchPlaceholder,
  options,
  selectedKeys,
  onToggle,
}) {
  const [expanded, setExpanded] = useState(true);
  const [query, setQuery] = useState("");
  const headingId = useId();
  const searchId = useId();

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.display.toLowerCase().includes(q));
  }, [options, query]);

  const selectedCount = selectedKeys.length;

  return (
    <div className="border-b border-gray-700 py-4">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        aria-controls={headingId}
        className="flex w-full items-center justify-between text-left text-white font-semibold"
      >
        <span>
          {title}
          {selectedCount > 0 && (
            <span className="ml-2 text-xs font-normal text-blue-300">
              ({selectedCount} selected)
            </span>
          )}
        </span>
        <span aria-hidden="true">{expanded ? "▾" : "▸"}</span>
      </button>

      {expanded && (
        <div id={headingId} className="mt-3">
          <label htmlFor={searchId} className="sr-only">
            {searchPlaceholder}
          </label>
          <input
            id={searchId}
            type="text"
            placeholder={searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full px-3 py-2 mb-2 rounded-md bg-gray-800 border border-gray-700 text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <ul className="max-h-56 overflow-y-auto space-y-1 pr-1">
            {filteredOptions.length === 0 && (
              <li className="text-xs text-gray-500 px-1 py-2">No matches.</li>
            )}
            {filteredOptions.map((opt) => {
              const checkboxId = `${searchId}-${opt.key}`;
              const isSelected = selectedKeys.includes(opt.key);
              return (
                <li key={opt.key}>
                  <label
                    htmlFor={checkboxId}
                    className="flex items-center justify-between gap-2 px-1 py-1.5 rounded hover:bg-gray-800 cursor-pointer text-sm"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <input
                        id={checkboxId}
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggle(opt.key)}
                        aria-label={opt.display}
                        className="shrink-0 accent-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <span
                        className={
                          isSelected
                            ? "truncate text-white font-medium"
                            : "truncate text-gray-300"
                        }
                      >
                        {opt.display}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-gray-400" aria-label={`${opt.count} members`}>
                      {opt.count}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
