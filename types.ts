
export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export type AlertCondition = 'above' | 'below';

export interface AlertConfig {
  id: number;
  ticker: string;
  price: number;
  condition: AlertCondition;
  timeframe: string;
}

export interface Alert {
  id: number;
  ticker: string;
  price: number;
  targetPrice: number;
  condition: AlertCondition;
  timestamp: Date;
  analysis: string;
  timeframe: string;
}