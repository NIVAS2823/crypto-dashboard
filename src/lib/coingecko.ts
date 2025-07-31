// lib/coingecko.ts

import axios from 'axios';

const COINGECKO_API_BASE_URL = 'https://api.coingecko.com/api/v3';
const API_KEY = process.env.COINGECKO_API_KEY;

// if (!API_KEY) {
//   console.error('COINGECKO_API_KEY is not defined in .env.local');
  
// }

const coingeckoApi = axios.create({
  baseURL: COINGECKO_API_BASE_URL,
  headers: {
    'x-cg-demo-api-key': API_KEY, 
  },
});


export interface CoinMarket {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  fully_diluted_valuation: number | null;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap_change_24h: number;
  market_cap_change_percentage_24h: number;
  circulating_supply: number;
  total_supply: number | null;
  max_supply: number | null;
  ath: number;
  ath_change_percentage: number;
  ath_date: string;
  atl: number;
  atl_change_percentage: number;
  atl_date: string;
  roi: null;
  last_updated: string;
}

export interface CoinDetail {
  id: string;
  symbol: string;
  name: string;
  asset_platform_id: string | null;
  platforms: { [key: string]: string };
  detail_platforms: { [key: string]: { decimal_place: number | null; contract_address: string } };
  block_time_in_minutes: number;
  hashing_algorithm: string | null;
  categories: string[];
  public_notice: string | null;
  additional_notices: unknown[]; 
  localization: { [key: string]: string };
  description: { [key: string]: string };
  links: {
    homepage: string[];
    blockchain_site: string[];
    official_forum_url: string[];
    chat_url: string[];
    announcement_url: string[];
twitter_screen_name: string | null;
facebook_username: string | null;
bitcointalk_thread_identifier: string | null;
telegram_channel_identifier: string | null;
subreddit_url: string | null;
    repos_url: {
      github: string[];
      bitbucket: string[];
    };
  };
  image: {
    thumb: string;
    small: string;
    large: string;
  };
  country_origin: string;
  genesis_date: string;
  sentiment_votes_up_percentage: number;
  sentiment_votes_down_percentage: number;
  market_cap_rank: number;
  coingecko_rank: number;
  coingecko_score: number;
  developer_score: number;
  community_score: number;
  liquidity_score: number;
  public_interest_score: number;
  market_data: {
    current_price: { [key: string]: number };
    total_volume: { [key: string]: number };
    market_cap: { [key: string]: number };
    total_supply: number | null;
    max_supply: number | null;
    circulating_supply: number;
    price_change_percentage_24h: number;
    price_change_percentage_7d: number;
    price_change_percentage_30d: number;
    price_change_percentage_90d: number;
  };
  community_data: unknown; 
  developer_data: unknown;
  public_interest_stats: unknown; 
  
  status_updates: unknown[]; 
  last_updated: string;
}

export interface MarketChart {
  prices: [number, number][]; 
  market_caps: [number, number][];
  total_volumes: [number, number][];
}


// --- API FUNCTIONS ---


export const getCoinMarkets = async (page: number = 1, perPage: number = 50): Promise<CoinMarket[]> => {
  try {
    const response = await coingeckoApi.get<CoinMarket[]>('/coins/markets', {
      params: {
        vs_currency: 'usd',
        order: 'market_cap_desc',
        per_page: perPage,
        page: page,
        sparkline: false,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching coin markets:', error);
    throw error;
  }
};


export const getCoinDetails = async (id: string): Promise<CoinDetail> => {
  try {
    const response = await coingeckoApi.get<CoinDetail>(`/coins/${id}`, {
      params: {
        localization: 'false', 
        tickers: false,
        market_data: true,
        community_data: false,
        developer_data: false,
        sparkline: false,
      },
    });
    return response.data;
  } catch (error) {
    console.error(`Error fetching coin details for ${id}:`, error);
    throw error;
  }
};


export const getCoinMarketChart = async (id: string, vsCurrency: string, days: number): Promise<MarketChart> => {
  try {
    const response = await coingeckoApi.get<MarketChart>(`/coins/${id}/market_chart`, {
      params: {
        vs_currency: vsCurrency,
        days: days,
      },
    });
    return response.data;
  } catch (error) {
    console.error(`Error fetching market chart for ${id}:`, error);
    throw error;
  }
};
