import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../utils/cn';

export const Dropdown = ({ trigger, children, align = 'right', className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, right: 0, left: 0 });
  const triggerRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      // Check if click is outside both trigger and dropdown menu
      if (
        triggerRef.current &&
        !triggerRef.current.contains(event.target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    // Close on scroll/resize for simplicity and to avoid detached UI
    const handleWindowEvents = () => {
      if (isOpen) setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('resize', handleWindowEvents);
      window.addEventListener('scroll', handleWindowEvents, true); // Capture phase to catch all scrolls
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('resize', handleWindowEvents);
      window.removeEventListener('scroll', handleWindowEvents, true);
    };
  }, [isOpen]);

  const toggleOpen = (e) => {
    e.stopPropagation(); // Prevent forcing parent clicks
    if (!isOpen && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUpwards = spaceBelow < 200; // Threshold for menu height

      if (openUpwards) {
          setCoords({
              bottom: window.innerHeight - rect.top + 6,
              left: rect.left,
              right: window.innerWidth - rect.right,
              width: rect.width,
              isUpwards: true
          });
      } else {
          setCoords({
              top: rect.bottom + 6,
              left: rect.left,
              right: window.innerWidth - rect.right,
              width: rect.width,
              isUpwards: false
          });
      }
    }
    setIsOpen(!isOpen);
  };

  return (
    <>
      <div
        ref={triggerRef}
        onClick={toggleOpen}
        className="inline-block"
      >
        {trigger}
      </div>
      {isOpen && createPortal(
        <div
          ref={dropdownRef}
          className={cn(
            "fixed z-[9999] w-56 rounded-xl bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none border border-slate-200 animate-in fade-in duration-100",
            coords.isUpwards ? "origin-bottom-right slide-in-from-bottom-2" : "origin-top-right slide-in-from-top-2",
            className
          )}
          style={{
            top: coords.isUpwards ? undefined : coords.top,
            bottom: coords.isUpwards ? coords.bottom : undefined,
            ...(align === 'right' ? { right: coords.right } : { left: coords.left })
          }}
          onClick={() => setIsOpen(false)}
        >
          <div className="py-1">
            {children}
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export const DropdownItem = ({ children, onClick, className, variant = 'default', ...props }) => {
  const variants = {
    default: "text-slate-700 hover:bg-slate-50",
    danger: "text-red-600 hover:bg-red-50",
  };

  return (
    <button
      onClick={(e) => {
        // e.stopPropagation(); // Optional: usually we want selection to bubble or just handle action
        onClick && onClick(e);
      }}
      className={cn(
        "group flex w-full items-center px-4 py-2 text-sm transition-colors cursor-pointer text-left",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};
