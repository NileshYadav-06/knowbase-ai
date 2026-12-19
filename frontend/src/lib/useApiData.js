import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";

// Loads data for a component that only shows it.
// Returns { data, error, reload }. While loading, data and error are both null.
export function useApiData(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    // Ignore an old answer that arrives after the path has changed
    let isOutdated = false;

    api
      .get(path)
      .then((result) => {
        if (!isOutdated) {
          setData(result);
          setError(null);
        }
      })
      .catch((err) => {
        if (!isOutdated) {
          setError(err);
        }
      });

    return () => {
      isOutdated = true;
    };
  }, [path, reloadCount]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);
  return { data, error, reload };
}
