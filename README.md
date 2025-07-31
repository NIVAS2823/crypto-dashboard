# 🪙 Crypto Dashboard

A sleek, responsive, and fully functional cryptocurrency dashboard built using Next.js, TypeScript, Tailwind CSS, and CoinGecko API. 
This application allows users to browse and filter top cryptocurrencies, view detailed coin stats and charts, and manage a personal watchlist—all with live data.

## 🚀 Live Demo

👉 [Click here to view it on Vercel](https://crypto-dashboard-silk-theta.vercel.app/)

## ✨ Features

### 📈 Markets List (Homepage)
- Paginated list of top cryptocurrencies (50 per page)
- Columns:
  - `#` (Market Cap Rank)
  - Coin (Icon, Name, Symbol)
  - Current Price
  - 24h Change (%)
  - Market Cap
  - 24h Volume
- 🔍 **Search** and client-side **filtering**
- ⏳ Loading, empty, and error states
- 💲 USD only for simplicity

 🔍 Coin Details Page `/coin/[id]`
- View detailed information for each coin:
  - Price, Market Cap, 24h Volume, Circulating/Total/Max Supply, Rank
- Interactive price chart with selectable ranges:
  - 24h / 7d / 30d / 90d
- Dynamically fetched using CoinGecko API

### ⭐ Watchlist `/watchlist`
- Users can add/remove coins from a local **watchlist**
- Watchlist is **persisted in `localStorage`**
- View same data as on main market list
- Realtime updates and price data for saved coins

### 🎁 Bonus Features
- Debounced search input (to avoid API spam)
- Responsive design for mobile/tablet/desktop
- Reusable components (Table, Card, Chart, etc.)
- Skeleton loaders and friendly empty/error messages

## 🛠 Tech Stack

| Technology     | Description                          |
|----------------|--------------------------------------|
| [Next.js]      |  React framework for building the app 
| [TypeScript]   | Optional typing support 
| [Tailwind CSS] | Utility-first CSS framework 
| [shadcn/ui]    | Beautiful, accessible UI components 
| [recharts]     | Charting library 
| [CoinGecko API]| Free crypto market data API 
| [Vercel]       | Hosting & deployment platform 

## 📦 Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/crypto-dashboard.git
cd crypto-dashboard

# 2. Install dependencies
npm install

# 3. Create a .env.local file (optional if using free CoinGecko API access)
# NEXT_PUBLIC_COINGECKO_API_KEY=your_api_key

# 4. Run the development server
npm run dev

# Open http://localhost:3000 in your browser
