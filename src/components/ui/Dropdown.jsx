import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../utils/cn';

export const Dropdown = ({ trigger, children, align = 'right', className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={ref}>
      <div onClick={() => setIsOpen(!isOpen)} className="cursor-pointer">{trigger}</div>
      {isOpen && (
        <div className={cn(
          "absolute z-50 mt-2 w-56 rounded-xl bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none border border-[var(--color-border)] animate-in fade-in zoom-in-95 duration-100",
          align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left',
          className
        )}>
           <div className="py-1">
             {children}
           </div>
        </div>
      )}
    </div>
  );
};

export const DropdownItem = ({ children, onClick, className, variant = 'default', ...props }) => {
  const variants = {
    default: "text-[var(--color-text-primary)] hover:bg-gray-50",
    danger: "text-[var(--color-error)] hover:bg-[var(--color-error)]/10",
  };

  return (
    <button
      onClick={(e) => {
        onClick && onClick(e);
      }}
      className={cn(
        "group flex w-full items-center px-4 py-2 text-sm transition-colors cursor-pointer",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};
