import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { Eye, EyeOff } from 'lucide-react';

const Input = ({ 
  label, 
  error, 
  className, 
  icon: Icon,
  fullWidth = true,
  type = 'text',
  ...props 
}) => {
  const [isPasswordVisible, setIsPasswordVisible] = React.useState(false);
  const isPasswordType = type === 'password';
  const inputType = isPasswordType ? (isPasswordVisible ? 'text' : 'password') : type;

  return (
    <div className={clsx("flex flex-col gap-1.5", fullWidth && "w-full", className)}>
      {label && (
        <label className="text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Icon className="h-4 w-4 text-gray-400" />
          </div>
        )}
        <input
          type={inputType}
          className={twMerge(
            "block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder-gray-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-500",
            Icon && "pl-10",
            isPasswordType && "pr-10",
            error && "border-red-500 focus:border-red-500 focus:ring-red-500"
          )}
          {...props}
        />
        {isPasswordType && (
            <button
                type="button"
                onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
            >
                {isPasswordVisible ? (
                    <EyeOff className="h-4 w-4" />
                ) : (
                    <Eye className="h-4 w-4" />
                )}
            </button>
        )}
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
};

export default Input;
