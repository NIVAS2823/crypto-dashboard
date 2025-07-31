'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { getCoinMarkets, CoinMarket } from '@/lib/coingecko';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ChevronLeftIcon, ChevronRightIcon, StarIcon } from '@radix-ui/react-icons';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Link from 'next/link';

import Image from 'next/image';

import { ArrowUpIcon, ArrowDownIcon, CaretSortIcon } from '@radix-ui/react-icons';
import { useWatchlist } from '@/hooks/useWatchlist'; // Correctly import the custom hook

const PER_PAGE = 50;

type SortColumn = 'market_cap_rank' | 'current_price' | 'price_change_percentage_24h' | 'market_cap' | 'total_volume' | null;
type SortDirection = 'asc' | 'desc';

export function CoinTable() {
  const [coins, setCoins] = useState<CoinMarket[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [priceChangeFilter, setPriceChangeFilter] = useState<string>('all');
  const [marketCapRankFilter, setMarketCapRankFilter] = useState<string>('all');
  const [sortColumn, setSortColumn] = useState<SortColumn>('market_cap_rank');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Use the custom hook for all watchlist logic
  const { watchlist, toggleWatchlist } = useWatchlist();

  const handleSort = useCallback((column: SortColumn) => {
    setSortColumn((prevCol) => {
      if (prevCol === column) {
        setSortDirection((prevDir) => (prevDir === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortDirection('asc');
      }
      return column;
    });
  }, []);

  const fetchCoins = useCallback(async (page: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getCoinMarkets(page, PER_PAGE);
      setCoins(data);
    }  catch (err: unknown) { 
  let errorMessage = "An unknown error occurred.";
  if (err instanceof Error) {
    errorMessage = err.message;
  }
  console.error("Failed to fetch coins:", err);
  setError(errorMessage || "Failed to load cryptocurrencies. Please try again later.");
} finally {
  setLoading(false);
}
  }, []);

  useEffect(() => {
    fetchCoins(currentPage);
  }, [currentPage, fetchCoins]);



  const sortedAndFilteredCoins = useMemo(() => {
    let currentCoins = [...coins];

    if (searchTerm) {
      currentCoins = currentCoins.filter(coin =>
        coin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        coin.symbol.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (priceChangeFilter === 'positive') {
      currentCoins = currentCoins.filter(coin => coin.price_change_percentage_24h !== null && coin.price_change_percentage_24h >= 0);
    } else if (priceChangeFilter === 'negative') {
      currentCoins = currentCoins.filter(coin => coin.price_change_percentage_24h !== null && coin.price_change_percentage_24h < 0);
    }

    if (marketCapRankFilter === 'top100') {
      currentCoins = currentCoins.filter(coin => coin.market_cap_rank && coin.market_cap_rank <= 100);
    } else if (marketCapRankFilter === 'top500') {
      currentCoins = currentCoins.filter(coin => coin.market_cap_rank && coin.market_cap_rank <= 500);
    }

    if (sortColumn) {
      currentCoins.sort((a, b) => {
        const direction = sortDirection === 'asc' ? 1 : -1;
        const aVal = a[sortColumn];
        const bVal = b[sortColumn];

        if (aVal === null || aVal === undefined) return direction;
        if (bVal === null || bVal === undefined) return -direction;

        // Explicitly handle each possible numeric sort column
        if (
          sortColumn === 'market_cap_rank' ||
          sortColumn === 'current_price' ||
          sortColumn === 'price_change_percentage_24h' ||
          sortColumn === 'market_cap' ||
          sortColumn === 'total_volume'
        ) {
          return direction * (aVal - bVal);
        }
        
        return 0;
      });
    }

    return currentCoins;
  }, [coins, searchTerm, priceChangeFilter, marketCapRankFilter, sortColumn, sortDirection]);


  const handleNextPage = () => setCurrentPage((prev) => prev + 1);
  const handlePrevPage = () => setCurrentPage((prev) => Math.max(1, prev - 1));

  const renderSortIcon = useCallback((column: SortColumn) => {
    if (sortColumn === column) {
      return sortDirection === 'asc' ? (
        <ArrowUpIcon className="ml-1 h-3 w-3 inline" />
      ) : (
        <ArrowDownIcon className="ml-1 h-3 w-3 inline" />
      );
    }
    return <CaretSortIcon className="ml-1 h-3 w-3 inline text-gray-500" />;
  }, [sortColumn, sortDirection]);

  return (
    <div className="container mx-auto p-4">
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <Input
          type="text"
          placeholder="Search by name or symbol..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-grow bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-teal-500 focus:border-teal-500"
        />

        <Select value={priceChangeFilter} onValueChange={setPriceChangeFilter}>
          <SelectTrigger className="w-full md:w-[180px] bg-gray-700 border-gray-600 text-white">
            <SelectValue placeholder="24h Change" />
          </SelectTrigger>
          <SelectContent className="bg-gray-800 text-white border-gray-700">
            <SelectItem value="all">24h Change: All</SelectItem>
            <SelectItem value="positive">24h Change: Positive</SelectItem>
            <SelectItem value="negative">24h Change: Negative</SelectItem>
          </SelectContent>
        </Select>

        <Select value={marketCapRankFilter} onValueChange={setMarketCapRankFilter}>
          <SelectTrigger className="w-full md:w-[180px] bg-gray-700 border-gray-600 text-white">
            <SelectValue placeholder="Market Cap Rank" />
          </SelectTrigger>
          <SelectContent className="bg-gray-800 text-white border-gray-700">
            <SelectItem value="all">Market Cap Rank: All</SelectItem>
            <SelectItem value="top100">Top 100</SelectItem>
            <SelectItem value="top500">Top 500</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading && (
        <div className="flex justify-center items-center h-[calc(100vh-300px)] text-xl text-gray-400">
          <span className="animate-pulse">Loading cryptocurrencies...</span>
        </div>
      )}

      {error && (
        <div className="text-red-500 text-center text-lg mt-10">
          <p>Error: {error}</p>
          <p>Please check your internet connection or try again later.</p>
        </div>
      )}

      {!loading && !error && sortedAndFilteredCoins.length === 0 && (
        <div className="flex justify-center items-center h-[calc(100vh-300px)] text-xl text-gray-400">
          No cryptocurrencies found matching your criteria.
        </div>
      )}

      {!loading && !error && sortedAndFilteredCoins.length > 0 && (
        <div className="overflow-x-auto rounded-lg shadow-xl">
          <table className="min-w-full bg-gray-800 border border-gray-700">
            <thead className="bg-gray-700">
              <tr>
                <th className="py-3 px-6 text-left text-xs font-medium text-gray-300 uppercase tracking-wider rounded-tl-lg cursor-pointer hover:bg-gray-600 transition-colors duration-200"
                    onClick={() => handleSort('market_cap_rank')}>
                  # {renderSortIcon('market_cap_rank')}
                </th>
                <th className="py-3 px-6 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Coin</th>
                <th className="py-3 px-6 text-right text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600 transition-colors duration-200"
                    onClick={() => handleSort('current_price')}>
                  Price {renderSortIcon('current_price')}
                </th>
                <th className="py-3 px-6 text-right text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600 transition-colors duration-200"
                    onClick={() => handleSort('price_change_percentage_24h')}>
                  24h % {renderSortIcon('price_change_percentage_24h')}
                </th>
                <th className="py-3 px-6 text-right text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600 transition-colors duration-200"
                    onClick={() => handleSort('market_cap')}>
                  Market Cap {renderSortIcon('market_cap')}
                </th>
                <th className="py-3 px-6 text-right text-xs font-medium text-gray-300 uppercase tracking-wider rounded-tr-lg cursor-pointer hover:bg-gray-600 transition-colors duration-200"
                    onClick={() => handleSort('total_volume')}>
                  24h Volume {renderSortIcon('total_volume')}
                </th>
                <th className="py-3 px-6 text-center text-xs font-medium text-gray-300 uppercase tracking-wider rounded-tr-lg">Watchlist</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {sortedAndFilteredCoins.map((coin) => (
                <tr key={coin.id} className="hover:bg-gray-700 transition-colors duration-200 ease-in-out">
                  <td className="py-4 px-6 whitespace-nowrap text-left text-sm text-gray-300">{coin.market_cap_rank}</td>
                  <td className="py-4 px-6 whitespace-nowrap text-left">
                    <Link href={`/coin/${coin.id}`} className="flex items-center group">
                      <Image src={coin.image} alt={coin.name} width={32} height={32} className="w-8 h-8 mr-3 rounded-full object-cover" />
                      <div className="flex flex-col">
                        <span className="font-semibold text-white text-base group-hover:text-teal-400 transition-colors duration-200">{coin.name}</span>
                        <span className="text-gray-400 uppercase text-xs">{coin.symbol}</span>
                      </div>
                    </Link>
                  </td>
                  <td className="py-4 px-6 whitespace-nowrap text-right text-sm text-white">
                    ${coin.current_price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 8 })}
                  </td>
                  <td className={`py-4 px-6 whitespace-nowrap text-right text-sm font-medium ${coin.price_change_percentage_24h >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {coin.price_change_percentage_24h?.toFixed(2)}%
                  </td>
                  <td className="py-4 px-6 whitespace-nowrap text-right text-sm text-gray-300">
                    ${coin.market_cap.toLocaleString()}
                  </td>
                  <td className="py-4 px-6 whitespace-nowrap text-right text-sm text-gray-300">
                    ${coin.total_volume.toLocaleString()}
                  </td>
                  <td className="py-4 px-6 whitespace-nowrap text-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`
                        ${watchlist.includes(coin.id) ? 'text-yellow-400' : 'text-gray-400'}
                        hover:text-yellow-400 focus:text-yellow-400 transition-colors duration-200
                      `}
                      onClick={() => toggleWatchlist(coin.id)}
                      aria-label={watchlist.includes(coin.id) ? "Remove from watchlist" : "Add to watchlist"}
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

      <div className="flex justify-between items-center mt-6">
        <Button
          onClick={handlePrevPage}
          disabled={currentPage === 1 || loading}
          className="bg-teal-500 hover:bg-teal-600 text-white disabled:bg-gray-700 disabled:text-gray-400"
        >
          <ChevronLeftIcon className="mr-2 h-4 w-4" /> Previous
        </Button>
        <span className="text-gray-300 text-sm">Page {currentPage}</span>
        <Button
          onClick={handleNextPage}
          disabled={loading || sortedAndFilteredCoins.length === 0}
          className="bg-teal-500 hover:bg-teal-600 text-white disabled:bg-gray-700 disabled:text-gray-400"
        >
          Next <ChevronRightIcon className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}