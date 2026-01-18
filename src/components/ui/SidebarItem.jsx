import React from 'react';
import { NavLink } from 'react-router-dom';
import * as LucideIcons from 'lucide-react';
import { cn } from '../../utils/cn';

export const SidebarItem = ({ item, collapsed }) => {
  // Smart Icon Resolution
  let iconName = item.icon;
  if (iconName === 'Circle' || !iconName) {
    const label = (item.name || item.label || '').toLowerCase();
    if (label.includes('user')) iconName = 'Users';
    else if (label.includes('role')) iconName = 'ShieldCheck';
    else if (label.includes('permission')) iconName = 'Lock';
    else if (label.includes('subscription')) iconName = 'CreditCard';
    else if (label.includes('log')) iconName = 'FileClock';
    else if (label.includes('setting')) iconName = 'Settings';
    else if (label.includes('dashboard')) iconName = 'LayoutDashboard';
    else if (label.includes('organization')) iconName = 'Building2';
    else if (label.includes('report')) iconName = 'FileBarChart';
    else if (label.includes('call')) iconName = 'Phone';
    else if (label.includes('agent')) iconName = 'Headphones';
  }

  const Icon = LucideIcons[iconName] || LucideIcons[item.icon] || LucideIcons.Circle;

  return (
    <NavLink
      to={item.route || item.path}
      className={({ isActive }) => cn(
        "flex items-center gap-3 px-4 h-[44px] rounded-[10px] text-sm font-medium transition-all duration-200 group relative overflow-hidden mb-1 mx-4",
        collapsed ? "justify-center mx-2 px-0" : "",
        isActive 
          ? "bg-[#EDE9FE] text-[#6D28D9] font-medium" 
          : "text-[#111827] hover:bg-[#F3F4F6] hover:text-[#111827]"
      )}
      title={collapsed ? item.name || item.label : ''}
    >
      {({ isActive }) => (
        <>
          <Icon className={cn("w-5 h-5 shrink-0 transition-colors", isActive ? "text-[#6D28D9]" : "text-[#6B7280] group-hover:text-[#111827]")} />
          
          <span className={cn("whitespace-nowrap transition-all duration-300", collapsed ? "opacity-0 w-0 hidden" : "opacity-100")}>
            {item.name || item.label}
          </span>

          {collapsed && (
            <div className="absolute left-full top-1/2 -translate-y-1/2 ml-4 px-3 py-2 bg-white text-[#111827] text-xs font-medium rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-[#E5E7EB]">
              {item.name || item.label}
              <div className="absolute top-1/2 right-full -translate-y-1/2 -mr-1 border-4 border-transparent border-r-[#E5E7EB]"></div>
            </div>
          )}
        </>
      )}
    </NavLink>
  );
};
