import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, X } from 'lucide-react';
import { cn } from '../../utils/cn';

export const Select = ({ 
  label, 
  options = [], 
  value, 
  onChange, 
  error, 
  className, 
  placeholder = "Select...",
  disabled = false,
  required = false,
  clearable = false,
  name,
  ...props 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const safeOptions = Array.isArray(options) ? options : [];
  const selectedOption = safeOptions.find(opt => String(opt.value) === String(value));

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
    const syntheticEvent = { target: { name, value: option.value } };
    onChange && onChange(syntheticEvent);
    setIsOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    const syntheticEvent = { target: { name, value: '' } };
    onChange && onChange(syntheticEvent);
  };

  return (
    <div className={cn("flex flex-col gap-1.5 w-full relative", className)} ref={containerRef}>
      {label && (
        <label className="text-sm font-medium text-[var(--color-text-secondary)] flex items-center gap-1">
          {label}
          {required && <span className="text-[var(--color-error)]">*</span>}
        </label>
      )}
      
      <div className="relative">
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={cn(
            "relative w-full text-left cursor-pointer transition-all duration-200 ease-in-out",
            "bg-[var(--color-surface)] border text-sm rounded-lg py-2.5 pl-3 pr-10 shadow-sm",
            "focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:ring-offset-0",
            error 
              ? "border-[var(--color-error)] focus:ring-[var(--color-error)]" 
              : isOpen 
                ? "border-[var(--color-primary)] ring-1 ring-[var(--color-primary)]" 
                : "border-[var(--color-border)] hover:border-[var(--color-text-secondary)]",
            disabled && "bg-gray-50 text-gray-400 cursor-not-allowed hover:border-[var(--color-border)]"
          )}
        >
          <span className={cn("block truncate", !selectedOption ? "text-gray-400" : "text-[var(--color-text-primary)]")}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 gap-1">
            {clearable && selectedOption && !disabled && (
              <div onClick={handleClear} className="p-0.5 hover:bg-gray-100 rounded text-gray-400 hover:text-[var(--color-error)] transition-colors cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </div>
            )}
            <ChevronDown className={cn("h-4 w-4 text-gray-400 transition-transform duration-200", isOpen && "rotate-180 text-[var(--color-primary)]")} />
          </div>
        </button>

        {isOpen && (
          <div className="absolute z-50 mt-1 w-full bg-[var(--color-surface)] rounded-lg py-1 border border-[var(--color-border)] shadow-lg max-h-60 overflow-auto animate-in fade-in zoom-in-95 duration-100 origin-top">
            {safeOptions.length === 0 ? (
              <div className="py-2.5 px-4 text-gray-400 text-sm text-center">No options</div>
            ) : (
              <div className="p-1">
                {safeOptions.map((option) => {
                  const isSelected = String(option.value) === String(value);
                  return (
                    <div
                      key={option.value}
                      onClick={() => handleSelect(option)}
                      className={cn(
                        "cursor-pointer select-none relative py-2 pl-3 pr-9 rounded-md text-sm transition-colors",
                        isSelected 
                          ? "bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-medium" 
                          : "text-[var(--color-text-primary)] hover:bg-gray-50"
                      )}
                    >
                      <span className="block truncate">{option.label}</span>
                      {isSelected && (
                        <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-[var(--color-primary)]">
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

      {error && <p className="text-xs text-[var(--color-error)] mt-1">{error}</p>}
    </div>
  );
};
