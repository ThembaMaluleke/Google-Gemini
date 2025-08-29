import React, { useState } from 'react';
import type { AlertCondition, AlertConfig } from '../types';
import { SetAlertIcon, CancelIcon } from './Icons';

interface AlertFormProps {
  addAlert: (config: Omit<AlertConfig, 'id'>) => void;
  cancelAlert: (id: number) => void;
  activeAlerts: AlertConfig[];
  ticker: string;
  timeframe: string;
  priceDecimals: number;
  initialPrice: number;
}

const AlertForm: React.FC<AlertFormProps> = ({ addAlert, cancelAlert, activeAlerts, ticker, timeframe, priceDecimals, initialPrice }) => {
  const [price, setPrice] = useState('');
  const [condition, setCondition] = useState<AlertCondition>('above');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = parseFloat(price);
    if (!isNaN(priceNum) && priceNum > 0) {
      addAlert({
        ticker: ticker,
        price: priceNum,
        condition,
        timeframe: timeframe,
      });
      setPrice('');
    }
  };

  const placeholderPrice = (initialPrice * 1.001).toFixed(priceDecimals);

  return (
    <div className="bg-bgl rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-4 text-txt">Set New Alert</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="ticker" className="block text-sm font-medium text-txt-dim mb-1">
            Ticker
          </label>
          <input
            type="text"
            id="ticker"
            value={`${ticker} (${timeframe})`}
            disabled
            className="w-full bg-brd border border-brd text-txt-dim rounded-md p-2 focus:ring-primary focus:border-primary"
          />
        </div>
        <div>
          <label htmlFor="price" className="block text-sm font-medium text-txt-dim mb-1">
            Alert Price
          </label>
          <input
            type="number"
            id="price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder={`e.g., ${placeholderPrice}`}
            required
            step="any"
            className="w-full bg-brd border-brd text-txt rounded-md p-2 focus:ring-primary focus:border-primary"
          />
        </div>
        <div className="flex gap-2">
            <button
                type="button"
                onClick={() => setCondition('above')}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold transition-colors ${condition === 'above' ? 'bg-up text-white' : 'bg-brd text-txt-dim hover:bg-bgn'}`}
            >
                Close Above
            </button>
            <button
                type="button"
                onClick={() => setCondition('below')}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold transition-colors ${condition === 'below' ? 'bg-down text-white' : 'bg-brd text-txt-dim hover:bg-bgn'}`}
            >
                Close Below
            </button>
        </div>
        <button
          type="submit"
          className="w-full bg-primary hover:bg-blue-600 text-white font-bold py-2.5 px-4 rounded-md flex items-center justify-center gap-2 transition-colors"
        >
          <SetAlertIcon />
          Set Alert
        </button>
      </form>
      
      {activeAlerts.length > 0 && (
        <div className="mt-6 pt-4 border-t border-brd">
          <h3 className="text-lg font-semibold text-txt mb-3">Active Alerts</h3>
          <ul className="space-y-2">
            {activeAlerts.map(alert => (
              <li key={alert.id} className="bg-brd p-3 rounded-md flex justify-between items-center text-sm">
                <p className="text-txt">
                  Alert if close is <span className={alert.condition === 'above' ? 'font-bold text-up' : 'font-bold text-down'}>{alert.condition}</span> ${alert.price.toFixed(priceDecimals)}
                </p>
                <button 
                  onClick={() => cancelAlert(alert.id)}
                  className="p-1.5 rounded-full text-txt-dim hover:bg-bgn hover:text-red-400 transition-colors"
                  aria-label="Cancel alert"
                >
                  <CancelIcon />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default AlertForm;