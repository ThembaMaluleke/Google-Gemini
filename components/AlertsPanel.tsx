import React, { useState } from 'react';
import type { Alert, AlertCondition } from '../types';
import { AiSparkleIcon, EditIcon, TrashIcon, SpinnerIcon } from './Icons';

interface AlertsPanelProps {
  alerts: Alert[];
  priceDecimals: number;
  onUpdateAlert: (id: number, newPrice: number, newCondition: AlertCondition) => void;
  onDeleteAlert: (id: number) => void;
  loadingMessage: string;
}

const AlertItem: React.FC<{
  alert: Alert;
  priceDecimals: number;
  onUpdate: (id: number, newPrice: number, newCondition: AlertCondition) => void;
  onDelete: (id: number) => void;
  loadingMessage: string;
}> = ({ alert, priceDecimals, onUpdate, onDelete, loadingMessage }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedPrice, setEditedPrice] = useState(alert.targetPrice.toFixed(priceDecimals));
  const [editedCondition, setEditedCondition] = useState<AlertCondition>(alert.condition);

  const handleSave = () => {
    const priceNum = parseFloat(editedPrice);
    if (!isNaN(priceNum) && priceNum > 0) {
      onUpdate(alert.id, priceNum, editedCondition);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedPrice(alert.targetPrice.toFixed(priceDecimals));
    setEditedCondition(alert.condition);
  };

  if (isEditing) {
    return (
      <div className="bg-brd rounded-md p-4 ring-2 ring-primary transition-all">
        <div className="flex justify-between items-start mb-3">
          <div>
            <p className="font-bold text-txt">{alert.ticker} <span className="text-sm font-normal text-txt-dim">({alert.timeframe})</span></p>
            <p className="text-xs text-txt-dim">{alert.timestamp.toLocaleTimeString()}</p>
          </div>
        </div>
        <div className="space-y-3">
          <div>
            <label htmlFor={`price-${alert.id}`} className="block text-sm font-medium text-txt-dim mb-1">
              New Target Price
            </label>
            <input
              type="number"
              id={`price-${alert.id}`}
              value={editedPrice}
              onChange={(e) => setEditedPrice(e.target.value)}
              step="any"
              className="w-full bg-bgn border-brd text-txt rounded-md p-2 text-sm focus:ring-primary focus:border-primary"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditedCondition('above')}
              className={`flex-1 py-2 px-3 rounded-md text-xs font-semibold transition-colors ${editedCondition === 'above' ? 'bg-up text-white' : 'bg-bgn text-txt-dim hover:bg-brd'}`}
            >
              Close Above
            </button>
            <button
              type="button"
              onClick={() => setEditedCondition('below')}
              className={`flex-1 py-2 px-3 rounded-md text-xs font-semibold transition-colors ${editedCondition === 'below' ? 'bg-down text-white' : 'bg-bgn text-txt-dim hover:bg-brd'}`}
            >
              Close Below
            </button>
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={handleCancel} className="bg-bgn text-txt-dim hover:bg-brd text-xs font-bold py-1.5 px-3 rounded-md">
            Cancel
          </button>
          <button onClick={handleSave} className="bg-primary hover:bg-blue-600 text-white text-xs font-bold py-1.5 px-3 rounded-md">
            Save Changes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-brd rounded-md p-4">
      <div className="flex justify-between items-start">
        <div>
          <p className="font-bold text-txt">{alert.ticker} <span className="text-sm font-normal text-txt-dim">({alert.timeframe})</span></p>
          <p className={`text-sm ${alert.condition === 'above' ? 'text-up' : 'text-down'}`}>
            Closed at ${alert.price.toFixed(priceDecimals)} (Target: {alert.condition} ${alert.targetPrice.toFixed(priceDecimals)})
          </p>
        </div>
        <div className="flex items-center gap-2">
          <p className="text-xs text-txt-dim">{alert.timestamp.toLocaleTimeString()}</p>
          <div className="flex gap-1">
            <button onClick={() => setIsEditing(true)} className="text-txt-dim hover:text-primary p-1 rounded-full hover:bg-primary/10 transition-colors" aria-label="Edit alert">
              <EditIcon />
            </button>
            <button onClick={() => onDelete(alert.id)} className="text-txt-dim hover:text-red-500 p-1 rounded-full hover:bg-red-500/10 transition-colors" aria-label="Delete alert">
              <TrashIcon />
            </button>
          </div>
        </div>
      </div>
      <div className="mt-3 pt-3 border-t border-bgn flex items-start gap-3">
        {alert.analysis === loadingMessage ? (
          <>
            <SpinnerIcon />
            <p className="text-sm text-txt-dim italic">{alert.analysis}</p>
          </>
        ) : (
          <>
            <AiSparkleIcon />
            <p className="text-sm text-txt-dim italic">{alert.analysis}</p>
          </>
        )}
      </div>
    </div>
  );
};


const AlertsPanel: React.FC<AlertsPanelProps> = ({ alerts, priceDecimals, onUpdateAlert, onDeleteAlert, loadingMessage }) => {
  return (
    <div className="bg-bgl rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-4 text-txt">Triggered Alerts</h2>
      <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
        {alerts.length === 0 ? (
          <p className="text-txt-dim text-center py-4">No alerts have been triggered yet.</p>
        ) : (
          alerts.map((alert) => (
            <AlertItem 
              key={alert.id}
              alert={alert}
              priceDecimals={priceDecimals}
              onUpdate={onUpdateAlert}
              onDelete={onDeleteAlert}
              loadingMessage={loadingMessage}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default AlertsPanel;