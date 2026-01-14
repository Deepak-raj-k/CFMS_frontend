import React from 'react';
import { Bell, Search, Menu, ChevronLeft, ChevronRight } from 'lucide-react';

const Header = ({ collapsed, setCollapsed }) => {
  const user = JSON.parse(localStorage.getItem('user')) || { name: 'John Doe', email: 'admin' };

  return (
    <header 
        className={`h-20 fixed top-0 right-0 z-30 flex items-center justify-between px-8 transition-all duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)]
        ${collapsed ? 'left-20' : 'left-72'} 
        bg-white/80 backdrop-blur-md border-b border-slate-200/60`}
    >
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="mr-4 p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
      >
        {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
      </button>

      {/* Left: Page Title Breadcrumb (Optional) or Search */}
      <div className="flex-1 max-w-xl">
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
          <input
            type="text"
            placeholder="Search agents, logs, or settings..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-100/50 border border-transparent rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all placeholder:text-slate-400 text-slate-700"
          />
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-6">
        <button className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-all">
          <Bell className="h-5 w-5" />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
        </button>
        
        <div className="h-6 w-px bg-slate-200" />

        <div className="flex items-center gap-3 p-1.5 pr-4">
          <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm shadow-md ring-2 ring-white">
            {user.name.charAt(0)}
          </div>
          <div className="hidden md:block text-left">
            <p className="text-sm font-semibold text-slate-700 leading-none">{user.name}</p>
            <p className="text-xs text-slate-500 mt-1">{user.email}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
