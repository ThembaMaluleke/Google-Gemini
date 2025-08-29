import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  Cell,
  Bar,
} from 'recharts';
import type { Candle } from '../types';

interface CandlestickChartProps {
  data: Candle[];
  alertPrice?: number;
  priceDecimals: number;
}

const CustomTooltip: React.FC<any> = ({ active, payload, priceDecimals }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const isUp = data.close >= data.open;
    return (
      <div className="bg-bgn/80 backdrop-blur-sm p-3 border border-brd rounded-md shadow-lg text-sm" role="tooltip">
        <p className="text-txt-dim">{new Date(data.time).toLocaleString()}</p>
        <p className={isUp ? 'text-up' : 'text-down'}>
          O: {data.open.toFixed(priceDecimals)} H: {data.high.toFixed(priceDecimals)} L: {data.low.toFixed(priceDecimals)} C: {data.close.toFixed(priceDecimals)}
        </p>
      </div>
    );
  }
  return null;
};

const CandlestickChart: React.FC<CandlestickChartProps> = ({ data, alertPrice, priceDecimals }) => {
  const [chartColors, setChartColors] = useState({ grid: '#E2E8F0', text: '#718096' });

  useEffect(() => {
    const updateColors = () => {
      const styles = getComputedStyle(document.documentElement);
      setChartColors({
        grid: styles.getPropertyValue('--color-brd').trim(),
        text: styles.getPropertyValue('--color-txt-dim').trim(),
      });
    };

    updateColors(); // Initial call

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.attributeName === 'class') {
          updateColors();
          break;
        }
      }
    });

    observer.observe(document.documentElement, { attributes: true });

    return () => observer.disconnect();
  }, []);
  
  if(data.length === 0) {
    return (
      <div className="w-full h-[500px] flex items-center justify-center text-txt-dim" aria-live="polite">
        Loading new ticker data...
      </div>
    );
  }

  const chartData = data.map(d => ({
    ...d,
    body: [d.open, d.close],
    wick: [d.low, d.high],
  }));

  const domain = [
    Math.min(...data.map(d => d.low)) * 0.99,
    Math.max(...data.map(d => d.high)) * 1.01,
  ];

  return (
    <ResponsiveContainer width="100%" height={500}>
      <ComposedChart data={chartData} margin={{ top: 20, right: 20, bottom: 20, left: 50 }}>
        <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" />
        <XAxis
          dataKey="time"
          tickFormatter={(time) => new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          stroke={chartColors.text}
          tick={{ fontSize: 12 }}
          dy={10}
        />
        <YAxis
          orientation="right"
          domain={domain}
          tickFormatter={(price) => `$${Number(price).toFixed(priceDecimals)}`}
          stroke={chartColors.text}
          tick={{ fontSize: 12 }}
          dx={5}
        />
        <Tooltip content={<CustomTooltip priceDecimals={priceDecimals} />} />

        {alertPrice && (
          <ReferenceLine
            y={alertPrice}
            stroke="var(--color-primary)"
            strokeDasharray="4 4"
            strokeWidth={2}
            label={{ value: `Alert @ ${alertPrice}`, position: 'right', fill: 'var(--color-primary)', fontSize: 12, dy: -5 }}
          />
        )}
        
        {/* Wick */}
        <Bar dataKey="wick" barSize={1} shape={<div/>} isAnimationActive={false} >
           {chartData.map((entry, index) => (
             <Cell key={`cell-wick-${index}`} fill={entry.close >= entry.open ? 'var(--color-up)' : 'var(--color-down)'}/>
            ))}
        </Bar>

        {/* Body */}
        <Bar dataKey="body" isAnimationActive={false}>
          {chartData.map((entry, index) => (
             <Cell key={`cell-body-${index}`} fill={entry.close >= entry.open ? 'var(--color-up)' : 'var(--color-down)'}/>
            ))}
        </Bar>
      </ComposedChart>
    </ResponsiveContainer>
  );
};

export default CandlestickChart;