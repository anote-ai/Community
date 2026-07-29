import React, { useEffect, useId, useMemo, useRef, useState } from "react";

// Searchable dropdown / autocomplete used for the Company and Job Title filters.
//
// allowFreeText=false (Company): committing only accepts an exact (case/whitespace
// insensitive) match against `options` — typing something that isn't a known company
// reverts to the last committed value instead of silently creating a new filter value.
// allowFreeText=true (Job Title): committing accepts whatever text was typed, so
// keyword matches like "CEO" work even though "CEO" alone may not be a full title.
export default function FilterCombobox({
  label,
  placeholder,
  options,
  value,
  onChange,
  allowFreeText = false,
}) {
  const inputId = useId();
  const listId = useId();
  const [inputText, setInputText] = useState(value || "");
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef(null);
  const isFirstValueSync = useRef(true);

  // Re-sync displayed text when `value` changes externally (e.g. a filter chip's
  // "x" button, or "Clear filters"). Skip the run that fires on mount — the
  // initial state already derives from `value`, and running this unconditionally
  // on mount can race a user's first keystroke and stomp it back to empty.
  useEffect(() => {
    if (isFirstValueSync.current) {
      isFirstValueSync.current = false;
      return;
    }
    setInputText(value || "");
  }, [value]);

  const filteredOptions = useMemo(() => {
    const q = inputText.trim().toLowerCase();
    if (!q) return options;
    return options.filter((option) => option.toLowerCase().includes(q));
  }, [options, inputText]);

  useEffect(() => {
    setHighlightedIndex(filteredOptions.length > 0 ? 0 : -1);
  }, [filteredOptions]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const commitValue = (nextValue) => {
    const trimmed = (nextValue || "").trim();
    onChange(trimmed);
    setInputText(trimmed);
    setIsOpen(false);
  };

  const revertOrCommitFreeText = () => {
    if (allowFreeText) {
      commitValue(inputText);
      return;
    }
    const exactMatch = options.find(
      (option) => option.toLowerCase() === inputText.trim().toLowerCase()
    );
    commitValue(exactMatch || value || "");
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIsOpen(true);
      setHighlightedIndex((i) => Math.min(i + 1, filteredOptions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (allowFreeText) {
        // Free-text keyword mode (Job Title): commit exactly what was typed so
        // "CEO" filters by keyword instead of jumping to the first suggestion.
        commitValue(inputText);
      } else if (isOpen && highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
        commitValue(filteredOptions[highlightedIndex]);
      } else {
        revertOrCommitFreeText();
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  const handleBlur = () => {
    // Runs after onMouseDown for option clicks (which preventDefault the blur),
    // so this only fires for genuine click-away / tab-away.
    setTimeout(revertOrCommitFreeText, 100);
  };

  const clear = () => {
    onChange("");
    setInputText("");
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={containerRef}>
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-label={label}
          placeholder={placeholder}
          value={inputText}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setInputText(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          className="w-full px-4 py-2 pr-8 rounded-md bg-gray-800 border border-gray-700 text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {value && (
          <button
            type="button"
            onClick={clear}
            aria-label={`Clear ${label} filter`}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
          >
            ×
          </button>
        )}
      </div>
      {isOpen && filteredOptions.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          aria-label={label}
          className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-md border border-gray-700 bg-gray-800 shadow-lg"
        >
          {filteredOptions.map((option, index) => (
            <li
              key={option}
              role="option"
              aria-selected={index === highlightedIndex}
              onMouseDown={(e) => {
                e.preventDefault();
                commitValue(option);
              }}
              onMouseEnter={() => setHighlightedIndex(index)}
              className={
                index === highlightedIndex
                  ? "px-3 py-2 cursor-pointer text-sm bg-blue-600 text-white"
                  : "px-3 py-2 cursor-pointer text-sm text-gray-300 hover:bg-gray-700"
              }
            >
              {option}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
