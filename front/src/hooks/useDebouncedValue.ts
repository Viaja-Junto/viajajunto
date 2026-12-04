import { useEffect, useState } from 'react';

/** O valor, mas só depois de `delayMs` sem mudar (ex.: buscar quando a pessoa para de digitar). */
function useDebouncedValue<Value>(value: Value, delayMs: number) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

export { useDebouncedValue };
