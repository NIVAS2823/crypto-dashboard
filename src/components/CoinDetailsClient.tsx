'use client';

import { getCoinDetails, getCoinMarketChart, CoinDetail, MarketChart } from '@/lib/coingecko';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { StarIcon } from '@radix-ui/react-icons';
import { PriceChart } from '@/components/PriceChart';
import { useWatchlist } from '@/hooks/useWatchlist';

interface CoinDetailsClientProps {
  id: string;
}

export function CoinDetailsClient({ id }: CoinDetailsClientProps) {
  const { watchlist, toggleWatchlist } = useWatchlist();

  const [coinDetails, setCoinDetails] = useState<CoinDetail | null>(null);
  const [chartData, setChartData] = useState<MarketChart | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [chartDays, setChartDays] = useState<number>(7);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const details = await getCoinDetails(id);
        setCoinDetails(details);
        const chart = await getCoinMarketChart(id, 'usd', chartDays);
        setChartData(chart);
      } catch (err: unknown) {
        let errorMessage = 'An unknown error occurred.';
        if (err instanceof Error) {
          errorMessage = err.message;
        }
        console.error(`Failed to fetch details for ${id}:`, err);
        setError(errorMessage || `Failed to load details for ${id}. Please try again later.`);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, chartDays]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <p className="text-gray-400 text-xl">Loading coin details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center text-center">
        <p className="text-red-500 text-xl">Error: {error}</p>
      </div>
    );
  }

  if (!coinDetails) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <p className="text-gray-400 text-xl">Coin details not found.</p>
      </div>
    );
  }

  const currentPriceUSD = coinDetails.market_data.current_price?.usd?.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 8,
  });
  const marketCapUSD = coinDetails.market_data.market_cap?.usd?.toLocaleString();
  const totalVolumeUSD = coinDetails.market_data.total_volume?.usd?.toLocaleString();

  return (
    <main className="min-h-screen p-4 md:p-8 bg-gray-900 text-white">
      <div className="container mx-auto max-w-7xl">
        {/* Header Section */}
        <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Image
              src={coinDetails.image.large}
              alt={coinDetails.name}
              width={64}
              height={64}
              className="rounded-full"
            />
            <h1 className="font-extrabold text-teal-400">
              <span className="text-3xl md:text-5xl">{coinDetails.name}</span>
              <span className="text-gray-400 uppercase text-xl md:text-3xl ml-2">
                {coinDetails.symbol}
              </span>
            </h1>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className={`${
              watchlist.includes(coinDetails.id) ? 'text-yellow-400' : 'text-gray-400'
            } hover:text-yellow-400 focus:text-yellow-400 transition-colors duration-200`}
            onClick={() => toggleWatchlist(coinDetails.id)}
            aria-label={
              watchlist.includes(coinDetails.id) ? 'Remove from watchlist' : 'Add to watchlist'
            }
          >
            <StarIcon className="h-8 w-8 fill-current" />
          </Button>
        </div>

        {/* Market Data and About */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-semibold mb-4 text-teal-300">Market Data</h2>
            <div className="space-y-3">
              <p className="flex justify-between items-center">
                <span className="text-gray-400">Current Price:</span>
                <span className="text-xl font-bold text-white">${currentPriceUSD}</span>
              </p>
              <p className="flex justify-between items-center">
                <span className="text-gray-400">Market Cap Rank:</span>
                <span className="text-white font-medium">{coinDetails.market_cap_rank}</span>
              </p>
              <p className="flex justify-between items-center">
                <span className="text-gray-400">Market Cap:</span>
                <span className="text-white font-medium">${marketCapUSD}</span>
              </p>
              <p className="flex justify-between items-center">
                <span className="text-gray-400">24h Volume:</span>
                <span className="text-white font-medium">${totalVolumeUSD}</span>
              </p>
              <p className="flex justify-between items-center">
                <span className="text-gray-400">Circulating Supply:</span>
                <span className="text-white font-medium">
                  {coinDetails.market_data.circulating_supply?.toLocaleString()}{' '}
                  {coinDetails.symbol.toUpperCase()}
                </span>
              </p>
              {coinDetails.market_data.total_supply && (
                <p className="flex justify-between items-center">
                  <span className="text-gray-400">Total Supply:</span>
                  <span className="text-white font-medium">
                    {coinDetails.market_data.total_supply.toLocaleString()}{' '}
                    {coinDetails.symbol.toUpperCase()}
                  </span>
                </p>
              )}
              {coinDetails.market_data.max_supply && (
                <p className="flex justify-between items-center">
                  <span className="text-gray-400">Max Supply:</span>
                  <span className="text-white font-medium">
                    {coinDetails.market_data.max_supply.toLocaleString()}{' '}
                    {coinDetails.symbol.toUpperCase()}
                  </span>
                </p>
              )}
              <p
                className={`flex justify-between items-center text-lg font-bold ${
                  coinDetails.market_data.price_change_percentage_24h >= 0
                    ? 'text-green-500'
                    : 'text-red-500'
                }`}
              >
                <span className="text-gray-400 font-normal">24h Price Change:</span>
                {coinDetails.market_data.price_change_percentage_24h?.toFixed(2)}%
              </p>
            </div>
          </div>

          <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-semibold mb-4 text-teal-300">
              About {coinDetails.name}
            </h2>
            <div
              className="text-gray-300 text-sm leading-relaxed max-h-60 overflow-y-auto custom-scrollbar"
              dangerouslySetInnerHTML={{ __html: coinDetails.description.en }}
            />
            {coinDetails.links.homepage[0] && (
              <p className="mt-4">
                <a
                  href={coinDetails.links.homepage[0]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-teal-400 hover:underline"
                >
                  Official Website
                </a>
              </p>
            )}
          </div>
        </div>

        {/* Price Chart Section */}
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg mb-8">
          <h2 className="text-2xl font-semibold mb-4 text-teal-300">Price Chart</h2>
          <div className="flex flex-wrap justify-center gap-2 mb-4">
            {[1, 7, 14, 30, 90, 180, 365].map((daysOption) => (
              <Button
                key={daysOption}
                variant={chartDays === daysOption ? 'default' : 'outline'}
                onClick={() => setChartDays(daysOption)}
                className={`${
                  chartDays === daysOption
                    ? 'bg-teal-500 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                } border border-gray-600 px-4 py-2 rounded-md transition-colors duration-200`}
              >
                {daysOption === 1 ? '24h' : `${daysOption}d`}
              </Button>
            ))}
          </div>
          {chartData?.prices && chartData.prices.length > 0 ? (
            <div className="min-h-[300px] w-full">
              <PriceChart data={chartData.prices} currency="usd" days={chartDays} />
            </div>
          ) : (
            <div className="text-center text-gray-400 min-h-[300px] flex items-center justify-center">
              No chart data available for this coin.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
