// src/hooks/useWatchlist.ts
'use client';

import { useState, useEffect, useCallback } from 'react';

const LOCAL_STORAGE_KEY = 'crypto-watchlist';

export const useWatchlist = () => {
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [isWatchlistLoaded, setIsWatchlistLoaded] = useState(false); 

  useEffect(() => {
    console.log("useWatchlist: useEffect for loading watchlist - Running on mount.");
    if (typeof window !== 'undefined') {
      const storedWatchlist = localStorage.getItem(LOCAL_STORAGE_KEY);
      console.log("useWatchlist: Raw stored watchlist from localStorage:", storedWatchlist);
      if (storedWatchlist) {
        try {
          const parsedWatchlist = JSON.parse(storedWatchlist);
          setWatchlist(parsedWatchlist);
          console.log("useWatchlist: Parsed watchlist from localStorage and set state:", parsedWatchlist);
        } catch (e) {
          console.error("useWatchlist: Failed to parse watchlist from localStorage", e);
          setWatchlist([]);
        }
      } else {
        console.log("useWatchlist: No watchlist found in localStorage (it was empty or null).");
      }
      setIsWatchlistLoaded(true);
      console.log("useWatchlist: setIsWatchlistLoaded(true)");
    }
  }, []);

  useEffect(() => {
    console.log(`useWatchlist: useEffect for saving watchlist - Watchlist state changed. isWatchlistLoaded: ${isWatchlistLoaded}`);
    if (isWatchlistLoaded && typeof window !== 'undefined') {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(watchlist));
      console.log("useWatchlist: Saved watchlist to localStorage:", watchlist);
    } else if (!isWatchlistLoaded) {
        console.log("useWatchlist: Not saving watchlist yet as it's not fully loaded.");
    }
  }, [watchlist, isWatchlistLoaded]);

  const toggleWatchlist = useCallback((coinId: string) => {
    setWatchlist(prevWatchlist => {
      const newState = prevWatchlist.includes(coinId)
        ? prevWatchlist.filter(item => item !== coinId)
        : [...prevWatchlist, coinId];
      console.log(`useWatchlist: Toggled ${coinId}. New state:`, newState);
      return newState;
    });
  }, []);

  return { watchlist, toggleWatchlist, isWatchlistLoaded };
};