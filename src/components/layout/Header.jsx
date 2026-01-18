import React from 'react';
import { Bell, Search, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/cn';

const Header = ({ collapsed, setCollapsed }) => {
  const { user } = useAuth();

  const displayName = user?.name || user?.username || 'John Doe';
  const displayRole = user?.role?.name || user?.roleName || 'admin';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <header 
        className={cn(
            "h-16 fixed top-0 right-0 z-30 flex items-center justify-between px-6 transition-all duration-300 ease-in-out bg-[var(--color-surface)]/80 backdrop-blur-md border-b border-[var(--color-border)]",
            collapsed ? 'left-20' : 'left-[280px]'
        )}
    >
      <div className="flex items-center gap-4">
        <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 text-gray-500 hover:text-[var(--color-text-primary)] hover:bg-gray-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/50"
        >
            {collapsed ? <PanelRightClose className="w-5 h-5" /> : <PanelRightOpen className="w-5 h-5" />}
        </button>

        {/* Search */}
        <div className="relative group w-64 hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-[var(--color-primary)] transition-colors" />
            <input
            type="text"
            placeholder="Search..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-[var(--color-background)] border border-transparent rounded-lg focus:bg-[var(--color-surface)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:outline-none transition-all placeholder:text-gray-400 text-[var(--color-text-primary)]"
            />
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-6">
        <button className="relative p-2 text-gray-500 hover:text-[var(--color-text-primary)] hover:bg-gray-100 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/50">
          <Bell className="h-5 w-5" />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[var(--color-error)] ring-2 ring-[var(--color-surface)]" />
        </button>
        
        <div className="h-6 w-px bg-[var(--color-border)]" />

        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-[var(--color-primary)] to-[var(--color-primary-hover)] flex items-center justify-center text-white font-semibold text-sm shadow-md ring-2 ring-[var(--color-surface)] select-none">
            {initial}
          </div>
          <div className="hidden md:block text-left">
            <p className="text-sm font-semibold text-[var(--color-text-primary)] leading-none">{displayName}</p>
            <p className="text-xs text-[var(--color-text-secondary)] mt-1 capitalize">{displayRole}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
