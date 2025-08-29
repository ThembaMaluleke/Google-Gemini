import React, { useState, useCallback, useEffect } from 'react';
import type { Candle, Alert, AlertConfig, AlertCondition } from './types';
import { getMarketAnalysis } from './services/geminiService';
import { useCandlestickData } from './hooks/useCandlestickData';
import AlertForm from './components/AlertForm';
import AlertsPanel from './components/AlertsPanel';
import { BellIcon, LogoIcon, ExchangeIcon, SunIcon, MoonIcon } from './components/Icons';

// Ticker configuration from OANDA
const TICKERS = [
  // Crypto
  'BTC/USD',
  // Forex Majors
  'EUR/USD', 'USD/JPY', 'GBP/USD', 'AUD/USD', 'USD/CHF', 'USD/CAD', 'NZD/USD',
  // Forex Minors/Crosses
  'EUR/JPY', 'GBP/JPY', 'EUR/GBP', 'AUD/JPY', 'EUR/CHF', 'CAD/JPY', 'NZD/JPY', 'AUD/CAD',
  // Commodities
  'XAU/USD', 'XAG/USD', 'WTICO/USD',
  // Indices
  'SPX500/USD', 'NAS100/USD', 'US30/USD', 'UK100/GBP', 'DE30/EUR', 'JP225/USD',
];

const TICKER_INFO: { [key: string]: { initialPrice: number; volatility: number; priceDecimals: number } } = {
  // Crypto
  'BTC/USD': { initialPrice: 67000, volatility: 150, priceDecimals: 2 },
  // Forex Majors
  'EUR/USD': { initialPrice: 1.08500, volatility: 0.0005, priceDecimals: 5 },
  'USD/JPY': { initialPrice: 157.200, volatility: 0.1, priceDecimals: 3 },
  'GBP/USD': { initialPrice: 1.27300, volatility: 0.0006, priceDecimals: 5 },
  'AUD/USD': { initialPrice: 0.66500, volatility: 0.0004, priceDecimals: 5 },
  'USD/CHF': { initialPrice: 0.90000, volatility: 0.0005, priceDecimals: 5 },
  'USD/CAD': { initialPrice: 1.37000, volatility: 0.0006, priceDecimals: 5 },
  'NZD/USD': { initialPrice: 0.61300, volatility: 0.0004, priceDecimals: 5 },
  // Forex Minors/Crosses
  'EUR/JPY': { initialPrice: 170.500, volatility: 0.12, priceDecimals: 3 },
  'GBP/JPY': { initialPrice: 199.800, volatility: 0.15, priceDecimals: 3 },
  'EUR/GBP': { initialPrice: 0.85000, volatility: 0.0004, priceDecimals: 5 },
  'AUD/JPY': { initialPrice: 104.500, volatility: 0.1, priceDecimals: 3 },
  'EUR/CHF': { initialPrice: 0.97500, volatility: 0.0005, priceDecimals: 5 },
  'CAD/JPY': { initialPrice: 114.500, volatility: 0.1, priceDecimals: 3 },
  'NZD/JPY': { initialPrice: 96.500, volatility: 0.1, priceDecimals: 3 },
  'AUD/CAD': { initialPrice: 0.91000, volatility: 0.0005, priceDecimals: 5 },
  // Commodities
  'XAU/USD': { initialPrice: 2300, volatility: 5, priceDecimals: 2 },    // Gold
  'XAG/USD': { initialPrice: 29.500, volatility: 0.1, priceDecimals: 3 },  // Silver
  'WTICO/USD': { initialPrice: 78.00, volatility: 0.5, priceDecimals: 2 }, // WTI Oil
  // Indices
  'SPX500/USD': { initialPrice: 5350, volatility: 10, priceDecimals: 2 },   // S&P 500
  'NAS100/USD': { initialPrice: 19000, volatility: 50, priceDecimals: 2 },  // Nasdaq 100
  'US30/USD': { initialPrice: 38800, volatility: 100, priceDecimals: 2 },   // Dow Jones
  'UK100/GBP': { initialPrice: 8250, volatility: 20, priceDecimals: 2 },    // FTSE 100
  'DE30/EUR': { initialPrice: 18500, volatility: 50, priceDecimals: 2 },     // DAX
  'JP225/USD': { initialPrice: 38600, volatility: 120, priceDecimals: 2 },  // Nikkei 225
};

const TIMEFRAMES: string[] = ['1m', '5m', '15m', '1h', '4h', '1d'];
const AI_LOADING_MESSAGE = "Generating AI analysis...";

const App: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [activeAlerts, setActiveAlerts] = useState<AlertConfig[]>([]);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>(Notification.permission);
  const [ticker, setTicker] = useState<string>('BTC/USD');
  const [timeframe, setTimeframe] = useState<string>('15m');
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    if (theme === 'dark') {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
      setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const currentTickerInfo = TICKER_INFO[ticker];

  const handleAlertTrigger = useCallback(async (candle: Candle) => {
    const triggeredAlerts = activeAlerts.filter(alert => {
      const price = candle.close;
      const target = alert.price;
      const condition = alert.condition;
      return (condition === 'above' && price > target) || (condition === 'below' && price < target);
    });

    if (triggeredAlerts.length > 0) {
      const triggeredAlertIds = new Set(triggeredAlerts.map(a => a.id));
      
      // Move triggered alerts from active to triggered panel with a loading state
      const newTriggeredAlerts: Alert[] = triggeredAlerts.map(alertConfig => ({
        id: Date.now() + Math.random(), // more unique id
        ticker: alertConfig.ticker,
        price: candle.close,
        targetPrice: alertConfig.price,
        condition: alertConfig.condition,
        timestamp: new Date(),
        analysis: AI_LOADING_MESSAGE,
        timeframe: alertConfig.timeframe,
      }));

      setAlerts(prev => [...newTriggeredAlerts, ...prev]);
      setActiveAlerts(prev => prev.filter(a => !triggeredAlertIds.has(a.id)));

      // Show notifications
      if(notificationPermission === 'granted') {
        triggeredAlerts.forEach(alertConfig => {
          new Notification('Price Alert Triggered!', {
            body: `${alertConfig.ticker} (${alertConfig.timeframe}) closed at $${candle.close.toFixed(currentTickerInfo.priceDecimals)}, meeting your condition to be ${alertConfig.condition} $${alertConfig.price.toFixed(currentTickerInfo.priceDecimals)}.`,
          });
        });
      }

      // Fetch AI analysis for each triggered alert
      newTriggeredAlerts.forEach(async (triggeredAlert) => {
        try {
          const analysis = await getMarketAnalysis(triggeredAlert.ticker, triggeredAlert.price, triggeredAlert.condition, currentTickerInfo.priceDecimals, triggeredAlert.timeframe);
          setAlerts(prev => prev.map(a => a.id === triggeredAlert.id ? { ...a, analysis } : a));
        } catch (error) {
          console.error("Error getting market analysis:", error);
           setAlerts(prev => prev.map(a => a.id === triggeredAlert.id ? { ...a, analysis: "Could not retrieve AI analysis due to an error." } : a));
        }
      });
    }
  }, [activeAlerts, notificationPermission, currentTickerInfo.priceDecimals]);
  
  // When ticker or timeframe changes, cancel any active alert
  useEffect(() => {
    setActiveAlerts([]);
  }, [ticker, timeframe]);

  useCandlestickData(ticker, timeframe, handleAlertTrigger, currentTickerInfo);

  const requestNotificationPermission = async () => {
    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
  };
  
  const addAlert = (newAlert: Omit<AlertConfig, 'id'>) => {
    setActiveAlerts(prev => [...prev, { ...newAlert, id: Date.now() }]);
  };

  const cancelAlert = (id: number) => {
    setActiveAlerts(prev => prev.filter(alert => alert.id !== id));
  };

  const handleUpdateAlert = (id: number, newPrice: number, newCondition: AlertCondition) => {
    setAlerts(prev =>
      prev.map(alert =>
        alert.id === id
          ? { ...alert, targetPrice: newPrice, condition: newCondition, analysis: 'Alert was edited. AI analysis will be regenerated upon next trigger.' }
          : alert
      )
    );
  };

  const handleDeleteAlert = (id: number) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
  };
  
  return (
    <div className="min-h-screen text-txt p-4 sm:p-6 lg:p-8 font-sans">
      <header className="flex flex-wrap justify-between items-center gap-4 mb-6 pb-4 border-b border-brd">
        <div className="flex items-center gap-3">
          <LogoIcon />
          <h1 className="text-2xl font-bold text-txt">Candle Close Alerter</h1>
        </div>
        <div className="flex items-center flex-wrap gap-4">
          <div className="relative">
            <ExchangeIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-txt-dim pointer-events-none" />
            <select
              value={ticker}
              onChange={(e) => setTicker(e.target.value)}
              className="appearance-none bg-bgl border border-brd rounded-md pl-10 pr-4 py-2 text-txt text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
              aria-label="Select trading pair"
            >
              {TICKERS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-1 bg-bgl border border-brd rounded-md p-1" role="group" aria-label="Select timeframe">
            {TIMEFRAMES.map(tf => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${timeframe === tf ? 'bg-primary text-white' : 'text-txt-dim hover:bg-brd'}`}
                aria-pressed={timeframe === tf}
              >
                {tf.toUpperCase()}
              </button>
            ))}
          </div>
          <button
            onClick={requestNotificationPermission}
            disabled={notificationPermission !== 'default'}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-bgl hover:bg-brd disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <BellIcon />
            {notificationPermission === 'granted' ? 'Notifications Enabled' : 'Enable Notifications'}
          </button>
          <button 
            onClick={toggleTheme} 
            className="p-2 rounded-md bg-bgl hover:bg-brd text-txt-dim transition-colors"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <MoonIcon /> : <SunIcon />}
          </button>
        </div>
      </header>

      <main className="max-w-xl mx-auto">
        <div className="space-y-6">
          <AlertForm 
            addAlert={addAlert} 
            cancelAlert={cancelAlert}
            activeAlerts={activeAlerts} 
            ticker={ticker}
            timeframe={timeframe}
            priceDecimals={currentTickerInfo.priceDecimals}
            initialPrice={currentTickerInfo.initialPrice}
          />
          <AlertsPanel 
            alerts={alerts} 
            priceDecimals={currentTickerInfo.priceDecimals} 
            onUpdateAlert={handleUpdateAlert}
            onDeleteAlert={handleDeleteAlert}
            loadingMessage={AI_LOADING_MESSAGE}
          />
        </div>
      </main>
    </div>
  );
};

export default App;