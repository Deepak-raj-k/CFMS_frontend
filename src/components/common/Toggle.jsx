import React from 'react';


import { clsx } from 'clsx';

const Toggle = ({ checked, onChange, label, description, disabled }) => {
  return (
    <div className="flex items-center justify-between">
      {(label || description) && (
        <span className="flex flex-col flex-grow mr-4">
          {label && <span className="text-sm font-medium text-gray-900">{label}</span>}
          {description && <span className="text-sm text-gray-500">{description}</span>}
        </span>
      )}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => !disabled && onChange(!checked)}
        className={clsx(
          "relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
          checked ? "bg-blue-600" : "bg-gray-200",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        <span
          className={clsx(
            "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
            checked ? "translate-x-5" : "translate-x-0"
          )}
        />
      </button>
    </div>
  );
};

export default Toggle;
