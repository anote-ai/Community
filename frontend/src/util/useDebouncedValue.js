import { useEffect, useState } from "react";

// Returns `value`, but only updates after it has been stable for `delayMs`.
// Used to avoid re-filtering/re-rendering on every keystroke.
export default function useDebouncedValue(value, delayMs = 250) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
