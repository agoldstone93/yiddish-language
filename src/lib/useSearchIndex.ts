import { useEffect, useState } from 'react';
import type { SearchEntry } from './searchIndex';

let cachedVerbs: SearchEntry[] | null = null;
let searchIndexPromise: Promise<SearchEntry[]> | null = null;

function fetchSearchIndex(): Promise<SearchEntry[]> {
  if (!searchIndexPromise) {
    searchIndexPromise = fetch('/search-index.json')
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to fetch search index: ${response.status}`);
        }
        return response.json() as Promise<SearchEntry[]>;
      })
      .then((data) => {
        cachedVerbs = data;
        return data;
      })
      .catch((error) => {
        searchIndexPromise = null;
        throw error;
      });
  }
  return searchIndexPromise;
}

export function useSearchIndex() {
  const [verbs, setVerbs] = useState<SearchEntry[]>(() => cachedVerbs ?? []);

  useEffect(() => {
    if (cachedVerbs) return;

    let cancelled = false;
    fetchSearchIndex()
      .then((data) => {
        if (!cancelled) {
          setVerbs(data);
        }
      })
      .catch(() => {
        // Leave verbs empty on fetch failure so the UI degrades gracefully
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return verbs;
}