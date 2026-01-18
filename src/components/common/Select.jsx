
import React, { useState, useRef, useEffect } from 'react';
import { clsx } from 'clsx';
import { ChevronDown, Check, X } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

const Select = ({ 
  label, 
  options = [], 
  value, 
  onChange, 
  error, 
  className, 
  placeholder = "Select an option",
  disabled = false,
  required = false,
  clearable = false,
  ...props 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const dropdownRef = useRef(null);

  // Ensure options is always an array
  const safeOptions = Array.isArray(options) ? options : [];
  
  // Find selected option (loose equality to handle string/number mismatch)
  const selectedOption = safeOptions.find(opt => opt.value == value);

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (option) => {
    // Create synthetic event to match standard React input behavior
    const syntheticEvent = {
      target: {
        name: props.name,
        value: option.value
      }
    };
    onChange && onChange(syntheticEvent);
    setIsOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    const syntheticEvent = {
        target: {
          name: props.name,
          value: ''
        }
      };
      onChange && onChange(syntheticEvent);
  };

  return (
    <div className={twMerge("flex flex-col gap-1.5 w-full relative group", className)} ref={containerRef}>
      {label && (
        <label className="text-sm font-semibold text-slate-700 ml-1 flex items-center gap-1">
          {label}
          {required && <span className="text-red-500">*</span>}
        </label>
      )}
      
      <div className="relative">
        <button
            type="button"
            onClick={() => !disabled && setIsOpen(!isOpen)}
            disabled={disabled}
            className={clsx(
            "relative w-full text-left cursor-pointer transition-all duration-200 ease-in-out",
            "bg-white border text-sm rounded-xl py-3 pl-4 pr-10 shadow-sm",
            "focus:outline-none focus:ring-[3px] focus:ring-blue-100",
            error 
                ? "border-red-300 hover:border-red-400 focus:border-red-500" 
                : isOpen 
                    ? "border-blue-500 ring-[3px] ring-blue-100 shadow-md" 
                    : "border-slate-200 hover:border-slate-300 hover:shadow-md",
            disabled && "bg-slate-50 text-slate-400 cursor-not-allowed hover:shadow-none hover:border-slate-200"
            )}
        >
            <span className={clsx("block truncate font-medium", !selectedOption ? "text-slate-400" : "text-slate-700")}>
            {selectedOption ? selectedOption.label : placeholder}
            </span>
            
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 gap-1">
                {clearable && selectedOption && !disabled && (
                    <div 
                        onClick={handleClear}
                        className="p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                    >
                        <X className="w-3.5 h-3.5" />
                    </div>
                )}
                <ChevronDown 
                className={clsx(
                    "h-4 w-4 text-slate-400 transition-transform duration-300",
                    isOpen && "transform rotate-180 text-blue-500"
                )} 
                />
            </div>
        </button>

        {/* Dropdown Menu - Added extra specificity to z-index and border styling */}
        {isOpen && (
            <div 
                ref={dropdownRef}
                className={clsx(
                    "absolute z-[100] mt-2 w-full bg-white rounded-xl py-2",
                    "border border-slate-100 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)]",
                    "max-h-[300px] overflow-auto",
                    "animate-in fade-in zoom-in-95 duration-150 origin-top"
                )}
            >
            {safeOptions.length === 0 ? (
                <div className="py-8 px-4 text-slate-400 text-sm text-center flex flex-col items-center gap-2">
                    <span className="text-xl">📭</span>
                    <span>No options available</span>
                </div>
            ) : (
                <div className="px-1.5 space-y-0.5">
                    {safeOptions.map((option) => {
                    const isSelected = option.value == value;
                    return (
                    <div
                        key={option.value}
                        onClick={() => handleSelect(option)}
                        className={clsx(
                        "cursor-pointer select-none relative py-2.5 pl-3 pr-9 rounded-lg transition-all duration-150",
                        isSelected 
                            ? "bg-blue-50 text-blue-700 font-semibold" 
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        )}
                    >
                        <span className="block truncate">
                        {option.label}
                        </span>

                        {isSelected && (
                        <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-blue-600 animate-in fade-in zoom-in-50 duration-200">
                            <Check className="h-4 w-4" />
                        </span>
                        )}
                    </div>
                    );
                })}
                </div>
            )}
            </div>
        )}
      </div>

      {error && (
        <p className="text-xs text-red-500 mt-1 ml-1 font-medium flex items-center gap-1 animate-in slide-in-from-top-1">
            <span className="inline-block w-1 h-1 rounded-full bg-red-500 my-auto" />
            {error}
        </p>
      )}
    </div>
  );
};

export default Select;
