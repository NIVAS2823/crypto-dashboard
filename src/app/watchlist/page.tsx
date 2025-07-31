// src/app/watchlist/page.tsx

'use client';

import React, { useState, useEffect } from 'react';
import { getCoinDetails } from '@/lib/coingecko';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { StarIcon } from '@radix-ui/react-icons';
import { useWatchlist } from '@/hooks/useWatchlist';

// A new, simplified type for what you actually display on the watchlist page.
// This avoids having to mock the entire complex CoinDetail object and fixes the type errors.
interface WatchlistDisplayCoin {
  id: string;
  name: string;
  symbol: string;
  image: {
    thumb: string;
    small?: string;
    large?: string;
  };
  market_cap_rank?: number | null;
  market_data: {
    current_price?: { usd?: number };
    market_cap?: { usd?: number };
    total_volume?: { usd?: number };
    price_change_percentage_24h?: number;
  };
  web_slug?: string;
  error?: string; // Add the optional error property
}

export default function WatchlistPage() {
  const { watchlist, toggleWatchlist } = useWatchlist();

  // Use the new simplified type for the state
  const [watchlistCoins, setWatchlistCoins] = useState<WatchlistDisplayCoin[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [globalError, setGlobalError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWatchlistDetails = async () => {
      if (watchlist.length === 0) {
        setWatchlistCoins([]);
        setLoading(false);
        setGlobalError(null);
        return;
      }

      setLoading(true);
      setGlobalError(null);

      const results = await Promise.allSettled(
        watchlist.map(id => getCoinDetails(id))
      );

      const fetchedCoins: WatchlistDisplayCoin[] = [];
      const failedCoinNames: string[] = [];

      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          // Map the successful API response to your simplified type
          const coin = result.value;
          fetchedCoins.push({
            id: coin.id,
            name: coin.name,
            symbol: coin.symbol,
            image: coin.image,
            market_cap_rank: coin.market_cap_rank,
            market_data: coin.market_data,
          });
        } else {
          const coinId = watchlist[index];
          console.error(`Failed to fetch details for coin ID: ${coinId}`, result.reason);

          // This fallback object now correctly matches the new simplified type
          fetchedCoins.push({
            id: coinId,
            name: coinId.charAt(0).toUpperCase() + coinId.slice(1).replace(/-/g, ' '),
            symbol: coinId.toUpperCase().slice(0, 5),
            image: {
              thumb: '/placeholder.png',
              small: '/placeholder.png',
              large: '/placeholder.png'
            },
            market_data: {}, // Minimal object to satisfy the type
            error: result.reason?.message || "Data unavailable",
          });
          failedCoinNames.push(coinId);
        }
      });
      setWatchlistCoins(fetchedCoins);
      if (failedCoinNames.length > 0) {
        setGlobalError(
          `Some data might be outdated or unavailable due to API limits. Failed to load: ${failedCoinNames.map(name => name.charAt(0).toUpperCase() + name.slice(1)).join(', ')}.`
        );
      }
      setLoading(false);
    };

    fetchWatchlistDetails();
  }, [watchlist]);

  if (loading) {
    return (
      <main className="min-h-screen p-8 bg-gray-900 text-white flex items-center justify-center">
        <p className="text-xl text-gray-400 animate-pulse">Loading watchlist...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-8 bg-gray-900 text-white">
      <h1 className="text-4xl font-extrabold mb-8 text-center text-teal-400">My Watchlist</h1>

      {globalError && (
        <div className="text-yellow-500 text-center text-lg mb-6 p-4 border border-yellow-700 rounded-md bg-yellow-900/20">
          {globalError}
        </div>
      )}

      {watchlistCoins.length === 0 && !globalError ? (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)] text-gray-400 text-xl">
          <p className="mb-4">Your watchlist is empty.</p>
          <p>Add coins from the <Link href="/" className="text-teal-400 hover:underline">market page</Link>!</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg shadow-xl">
          <table className="min-w-full bg-gray-800 border border-gray-700">
            <thead className="bg-gray-700">
              <tr>
                <th className="py-3 px-6 text-left text-xs font-medium text-gray-300 uppercase tracking-wider rounded-tl-lg">#</th>
                <th className="py-3 px-6 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Coin</th>
                <th className="py-3 px-6 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Price</th>
                <th className="py-3 px-6 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">24h %</th>
                <th className="py-3 px-6 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Market Cap</th>
                <th className="py-3 px-6 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">24h Volume</th>
                <th className="py-3 px-6 text-center text-xs font-medium text-gray-300 uppercase tracking-wider rounded-tr-lg">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {watchlistCoins.map((coin) => (
                <tr key={coin.id} className="hover:bg-gray-700 transition-colors duration-200 ease-in-out">
                  <td className="py-4 px-6 whitespace-nowrap text-left text-sm text-gray-300">{coin.market_cap_rank || '-'}</td>
                  <td className="py-4 px-6 whitespace-nowrap text-left">
                    {coin.error ? (
                      <div className="flex items-center text-red-400">
                        <Image src={coin.image.thumb} alt={coin.name} width={32} height={32} className="w-8 h-8 mr-3 rounded-full object-cover" />
                        <div className="flex flex-col">
                          <span className="font-semibold text-red-400 text-base">{coin.name}</span>
                          <span className="text-red-500 uppercase text-xs">Error</span>
                        </div>
                      </div>
                    ) : (
                      <Link href={`/coin/${coin.id}`} className="flex items-center group">
                        <Image src={coin.image.thumb} alt={coin.name} width={32} height={32} className="w-8 h-8 mr-3 rounded-full object-cover" />
                        <div className="flex flex-col">
                          <span className="font-semibold text-white text-base group-hover:text-teal-400 transition-colors duration-200">{coin.name}</span>
                          <span className="text-gray-400 uppercase text-xs">{coin.symbol}</span>
                        </div>
                      </Link>
                    )}
                  </td>
                  <td className="py-4 px-6 whitespace-nowrap text-right text-sm text-white">
                    {coin.error ? 'N/A' : `$${coin.market_data.current_price?.usd?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 8 })}`}
                  </td>
                  <td className={`py-4 px-6 whitespace-nowrap text-right text-sm font-medium ${coin.error ? 'text-gray-500' : (coin.market_data.price_change_percentage_24h && coin.market_data.price_change_percentage_24h >= 0 ? 'text-green-500' : 'text-red-500')}`}>
                    {coin.error ? 'N/A' : `${coin.market_data.price_change_percentage_24h?.toFixed(2)}%`}
                  </td>
                  <td className="py-4 px-6 whitespace-nowrap text-right text-sm text-gray-300">
                    {coin.error ? 'N/A' : `$${coin.market_data.market_cap?.usd?.toLocaleString()}`}
                  </td>
                  <td className="py-4 px-6 whitespace-nowrap text-right text-sm text-gray-300">
                    {coin.error ? 'N/A' : `$${coin.market_data.total_volume?.usd?.toLocaleString()}`}
                  </td>
                  <td className="py-4 px-6 whitespace-nowrap text-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-yellow-400 hover:text-gray-400 focus:text-gray-400 transition-colors duration-200"
                      onClick={() => toggleWatchlist(coin.id)}
                      aria-label="Remove from watchlist"
                    >
                      <StarIcon className="h-5 w-5 fill-current" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}