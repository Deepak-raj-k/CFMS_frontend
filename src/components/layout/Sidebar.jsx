import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Bot, Phone, MessageSquare, BarChart2, Settings, ChevronLeft, ChevronRight, Mic2, LogOut } from 'lucide-react';
import { clsx } from 'clsx';
import { MENU_ITEMS } from '../../utils/constants';

const icons = {
  LayoutDashboard,
  Bot,
  Phone,
  MessageSquare,
  BarChart: BarChart2,
  Settings
};

const Sidebar = ({ collapsed, setCollapsed }) => {
  return (
    <aside 
      className={clsx(
        "bg-[#0f172a] h-screen fixed left-0 top-0 bottom-0 z-40 transition-all duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)] flex flex-col shadow-xl border-r border-slate-800/50",
        collapsed ? "w-20" : "w-72"
      )}
    >
      {/* Brand Area */}
      <div className={clsx("h-20 flex items-center shrink-0 border-b border-slate-800/60 relative overflow-hidden transition-all", collapsed ? "justify-center px-0" : "px-6")}>
        {/* Glow effect behind logo */}
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-blue-500/10 to-transparent pointer-events-none" />
        
        <div className="flex items-center gap-3 text-white overflow-hidden whitespace-nowrap relative z-10">
          <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2.5 rounded-xl shadow-lg shadow-blue-500/20 shrink-0">
            <Mic2 className="w-5 h-5 text-white" />
          </div>
          <div className={clsx("flex flex-col transition-opacity duration-300", collapsed ? "opacity-0 w-0 hidden" : "opacity-100")}>
             <span className="font-bold text-lg tracking-tight">VoiceAdmin</span>
             <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Enterprise</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className={clsx("flex-1 overflow-y-auto py-6 flex flex-col gap-1", collapsed ? "px-4" : "px-3")}>
        <div className={clsx("px-3 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider transition-opacity", collapsed && "opacity-0 hidden")}>
            Main Menu
        </div>
        
        {MENU_ITEMS.map((item) => {
          const Icon = icons[item.icon];
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => clsx(
                "flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 group relative overflow-hidden",
                collapsed && "justify-center",
                isActive 
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              )}
              title={collapsed ? item.label : ''}
            >
               {({ isActive }) => (
                  <>
                    {/* Active Indicator Line (Left) */}
                    {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 h-8 w-1 bg-white/20 rounded-r-full" />}
                    
                    <Icon className={clsx("w-5 h-5 shrink-0 transition-colors", isActive ? "text-white" : "text-slate-400 group-hover:text-white")} />
                    
                    <span className={clsx("whitespace-nowrap transition-all duration-300", collapsed ? "opacity-0 w-0 hidden" : "opacity-100")}>
                        {item.label}
                    </span>

                    {/* Collapsed Tooltip */}
                    {collapsed && (
                        <div className="absolute left-full top-1/2 -translate-y-1/2 ml-4 px-3 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-slate-700">
                        {item.label}
                         {/* Arrow */}
                         <div className="absolute top-1/2 right-full -translate-y-1/2 -mr-1 border-4 border-transparent border-r-slate-900"></div>
                        </div>
                    )}
                  </>
               )}
            </NavLink>
          );
        })}
      </div>

      {/* Logout Section */}
      <div className={clsx("p-4 border-t border-slate-800/60 bg-slate-900/50 shrink-0 flex flex-col gap-1", collapsed ? "px-4" : "px-3")}>
        <button
            onClick={() => {
                localStorage.removeItem('auth_token');
                localStorage.removeItem('user');
                window.location.href = '/signin';
            }}
            className={clsx(
                "flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 group relative overflow-hidden w-full text-slate-400 hover:bg-red-500/10 hover:text-red-400",
                collapsed && "justify-center"
            )}
            title={collapsed ? "Logout" : ''}
        >
            <LogOut className="w-5 h-5 shrink-0 transition-colors" />
            <span className={clsx("whitespace-nowrap transition-all duration-300", collapsed ? "opacity-0 w-0 hidden" : "opacity-100")}>
                Logout
            </span>

             {/* Collapsed Tooltip */}
             {collapsed && (
                <div className="absolute left-full top-1/2 -translate-y-1/2 ml-4 px-3 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-slate-700">
                Logout
                 {/* Arrow */}
                 <div className="absolute top-1/2 right-full -translate-y-1/2 -mr-1 border-4 border-transparent border-r-slate-900"></div>
                </div>
            )}
        </button>
      </div>


    </aside>
  );
};

export default Sidebar;
