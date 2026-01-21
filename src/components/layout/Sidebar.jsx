import React from 'react';
import * as LucideIcons from 'lucide-react';
import { cn } from '../../utils/cn';
import { useAuth } from '../../context/AuthContext';
import { API_URL } from '../../services/api';
import { SidebarItem } from '../ui/SidebarItem';

const Sidebar = ({ collapsed, setCollapsed }) => {
  const { sidebarMenus, logout, platformSettings } = useAuth();
  
  const platformName = platformSettings?.platform_name || 'VoiceOps';
  const logoUrl = platformSettings?.platform_logo_url || platformSettings?.logo_url;
  const logoSrc = logoUrl 
    ? (logoUrl.startsWith('http') ? logoUrl : `${API_URL.replace('/api', '')}${logoUrl}`)
    : null;

  return (
    <aside 
      className={cn(
        "bg-[#F9FAFB] h-screen fixed left-0 top-0 bottom-0 z-40 transition-all duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)] flex flex-col border-r border-[#E5E7EB]",
        collapsed ? "w-20" : "w-[280px]"
      )}
    >
      {/* Brand Area */}
      <div className={cn("h-[72px] flex items-center shrink-0 transition-all", collapsed ? "justify-center px-0" : "px-6")}>
        <div className="flex items-center gap-3 text-[#111827] overflow-hidden whitespace-nowrap relative z-10 w-full">
          <div className="p-2 rounded-lg shrink-0 flex items-center justify-center">
            {logoSrc ? (
                 <img src={logoSrc} alt="Logo" className="w-9 h-9 object-contain" />
            ) : (
                 <LucideIcons.Mic2 className="w-9 h-9 text-[#6D28D9]" />
            )}
          </div>
          <div className={cn("flex flex-col transition-opacity duration-300", collapsed ? "opacity-0 w-0 hidden" : "opacity-100")}>
             <span className="font-bold text-xl tracking-tight leading-none text-[#111827]">{platformName}</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-1 custom-scrollbar">
        {sidebarMenus.map((item, index) => {
            if (item.screens && item.screens.length > 0) {
                 return (
                     <div key={item.id || index} className="mb-2">
                          <div className={cn("px-6 mb-2 mt-2 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider transition-opacity", collapsed && "opacity-0 hidden")}>
                              {item.name}
                          </div>
                          {item.screens.map(screen => <SidebarItem key={screen.id || screen.route || screen.path} item={screen} collapsed={collapsed} />)}
                     </div>
                 );
            }
            return <SidebarItem key={item.id || item.route || item.path} item={item} collapsed={collapsed} />;
        })}

        {(!sidebarMenus || sidebarMenus.length === 0) && (
            <div className="px-4 py-4 text-xs text-[#9CA3AF] text-center">
                {collapsed ? '...' : 'No menu items found'}
            </div>
        )}
      </div>

      {/* Logout Section */}
      <div className="p-4 shrink-0 mb-2 border-t border-[#F3F4F6]">
        <button
            onClick={logout}
            className={cn(
                "flex items-center gap-3 px-4 py-2.5 rounded-[10px] text-sm font-medium transition-all duration-200 group relative overflow-hidden w-full text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827] mx-0",
                collapsed ? "justify-center" : ""
            )}
            title={collapsed ? "Logout" : ''}
        >
            <LucideIcons.LogOut className="w-5 h-5 shrink-0 transition-colors" />
            <span className={cn("whitespace-nowrap transition-all duration-300", collapsed ? "opacity-0 w-0 hidden" : "opacity-100")}>
                Logout
            </span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
