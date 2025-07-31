'use client'; 

import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import moment from 'moment';

interface CustomTooltipProps {
  active?: boolean;
  payload?: { value: number }[];
  label?: number;
  currency?: string;
}

interface PriceChartProps {
  data: [number, number][]; 
  currency: string; 
  days: number; 
}

const CustomTooltip = ({ active, payload, label, currency }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    const timestamp = label;
    const price = payload[0].value;
    const date = moment(timestamp).format('MMM DD, YYYY HH:mm');

    return (
      <div className="p-3 bg-gray-700 text-white rounded-lg shadow-md border border-gray-600">
        <p className="text-sm font-semibold">{date}</p>
        <p className="text-lg font-bold text-teal-300">{`Price: ${price.toLocaleString('en-US', { style: 'currency', currency: currency?.toUpperCase(), minimumFractionDigits: 2, maximumFractionDigits: 8 })}`}</p>
      </div>
    );
  }
  return null;
};


export function PriceChart({ data, currency, days }: PriceChartProps) {

  const chartData = data.map(([timestamp, price]) => ({
    date: timestamp,
    price: price,
  }));

  const formatXAxis = (tickItem: number) => {
    if (days <= 1) { 
      return moment(tickItem).format('HH:mm');
    } else if (days <= 7) {
      return moment(tickItem).format('MMM DD');
    } else if (days <= 30) { 
      return moment(tickItem).format('MMM DD');
    } else { 
      return moment(tickItem).format('MMM YYYY');
    }
  };

  return (
    <div style={{ width: '100%', height: 400 }}>
      <ResponsiveContainer>
        <LineChart
          data={chartData}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
          <XAxis
            dataKey="date"
            tickFormatter={formatXAxis}
            minTickGap={60} 
            stroke="#cbd5e0" 
            tick={{ fill: '#cbd5e0' }}
            domain={['dataMin', 'dataMax']}
            scale="time"
            type="number"
          />
          <YAxis
            domain={['dataMin', 'auto']}
            tickFormatter={(value) => value.toLocaleString('en-US', { style: 'currency', currency: currency.toUpperCase(), maximumFractionDigits: 2 })}
            stroke="#cbd5e0"
            tick={{ fill: '#cbd5e0' }}
          />
          <Tooltip content={<CustomTooltip currency={currency} />} />
          <Line
            type="monotone"
            dataKey="price"
            stroke="#00C49F" 
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}