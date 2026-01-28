
import React, { useEffect, useState } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle
};

const colors = {
  success: 'bg-green-50 text-green-800 border-green-200',
  error: 'bg-red-50 text-red-800 border-red-200',
  info: 'bg-blue-50 text-blue-800 border-blue-200',
  warning: 'bg-yellow-50 text-yellow-800 border-yellow-200'
};

const iconColors = {
  success: 'text-green-500',
  error: 'text-red-500',
  info: 'text-blue-500',
  warning: 'text-yellow-500'
};

const Toast = ({ type = 'info', message, onClose, isVisible, action }) => {
  const Icon = icons[type];

  return (
    <div
      className={clsx(
        "fixed top-5 right-5 z-50 flex items-start gap-4 p-4 rounded-xl border shadow-xl transition-all duration-300 transform max-w-sm w-full",
        colors[type],
        isVisible ? "translate-y-0 opacity-100" : "-translate-y-8 opacity-0 pointer-events-none"
      )}
    >
      <Icon className={clsx("w-5 h-5 mt-0.5 shrink-0", iconColors[type])} />
      <div className="flex-1">
        <h4 className="font-semibold text-sm capitalize">{type}</h4>
        <p className="text-sm opacity-90">{message}</p>
        {action && (
            <button 
                onClick={action.onClick}
                className="mt-2 text-xs font-semibold underline hover:no-underline text-inherit"
            >
                {action.label}
            </button>
        )}
      </div>
      <button 
        onClick={onClose} 
        className="p-1 hover:bg-black/5 rounded-full transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default Toast;
