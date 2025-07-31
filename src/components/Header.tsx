import Link from 'next/link';
import React from 'react';

export function Header() {
  return (
    <nav className="bg-gray-800 p-4 flex justify-center space-x-8 text-lg font-semibold text-white shadow-md">
      <Link href="/" className="hover:text-teal-400 transition-colors duration-200">
        Markets
      </Link>
      <Link href="/watchlist" className="hover:text-teal-400 transition-colors duration-200">
        My Watchlist
      </Link>
    </nav>
  );
}