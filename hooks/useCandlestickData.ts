
import { useState, useEffect, useRef } from 'react';
import type { Candle } from '../types';

const SIMULATION_TICK_MS = 2000; // Update price every 2 seconds

const TIMEFRAME_MAP: { [key: string]: number } = {
  '1m': 1 * 60 * 1000,
  '5m': 5 * 60 * 1000,
  '15m': 15 * 60 * 1000,
  '1h': 60 * 60 * 1000,
  '4h': 4 * 60 * 60 * 1000,
  '1d': 24 * 60 * 60 * 1000,
};

export const useCandlestickData = (
  ticker: string, 
  timeframe: string,
  onCandleClose: (candle: Candle) => void,
  tickerInfo: { initialPrice: number; volatility: number; priceDecimals: number }
) => {
  const [data, setData] = useState<Candle[]>([]);
  const lastCandleCloseTime = useRef<number | null>(null);
  const timeframeMs = TIMEFRAME_MAP[timeframe] || TIMEFRAME_MAP['15m'];
  
  // Effect to reset data when ticker or timeframe changes
  useEffect(() => {
    const generateInitialData = (initialPrice: number, volatility: number): Candle[] => {
        const time = Math.floor(Date.now() / timeframeMs) * timeframeMs;
        const open = initialPrice;
        const close = open + (Math.random() - 0.5) * volatility;
        const high = Math.max(open, close) + Math.random() * volatility * 0.5;
        const low = Math.min(open, close) - Math.random() * volatility * 0.5;
        return [{ time, open, high, low, close }];
    };

    const initialData = generateInitialData(tickerInfo.initialPrice, tickerInfo.volatility);
    setData(initialData);
    lastCandleCloseTime.current = null;
  }, [ticker, timeframe, tickerInfo, timeframeMs]);

  useEffect(() => {
    const interval = setInterval(() => {
      setData(prevData => {
        if (prevData.length === 0) return prevData;

        const now = Date.now();
        const currentCandleTime = Math.floor(now / timeframeMs) * timeframeMs;
        
        const lastCandle = prevData[prevData.length - 1];

        // If a new interval has started
        if (currentCandleTime > lastCandle.time) {
          // Finalize the last candle
          const finalLastCandle = { ...lastCandle };
          
          // Trigger the close callback only if it's a new candle
          if (lastCandleCloseTime.current !== finalLastCandle.time) {
             onCandleClose(finalLastCandle);
             lastCandleCloseTime.current = finalLastCandle.time;
          }
         
          // Start a new candle
          const newCandle: Candle = {
            time: currentCandleTime,
            open: finalLastCandle.close,
            high: finalLastCandle.close,
            low: finalLastCandle.close,
            close: finalLastCandle.close,
          };
          return [...prevData, newCandle].slice(-2); // Keep data array minimal
        }

        // Otherwise, update the current candle
        const updatedData = [...prevData];
        const currentCandle = updatedData[updatedData.length - 1];
        
        const priceChange = (Math.random() - 0.49) * (tickerInfo.volatility / 20);
        const newPrice = Math.max(0, currentCandle.close + priceChange);

        currentCandle.close = newPrice;
        currentCandle.high = Math.max(currentCandle.high, newPrice);
        currentCandle.low = Math.min(currentCandle.low, newPrice);
        
        return updatedData;
      });
    }, SIMULATION_TICK_MS);

    return () => clearInterval(interval);
  }, [onCandleClose, tickerInfo.volatility, timeframeMs]);
};
