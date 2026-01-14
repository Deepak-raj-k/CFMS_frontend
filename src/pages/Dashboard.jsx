import React, { useEffect, useState } from 'react';
import { Users, Phone, PhoneCall, AlertCircle, ArrowUpRight, ArrowDownRight, MoreHorizontal, Activity } from 'lucide-react';
import PageContainer from '../components/layout/PageContainer';
import { mockApi } from '../services/api';

const StatCard = ({ title, value, icon: Icon, trend, trendValue, color, delay }) => {
  const colorStyles = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    purple: "bg-violet-50 text-violet-600",
    red: "bg-rose-50 text-rose-600"
  };

  return (
    <div 
        className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-lg hover:shadow-slate-200/50 hover:-translate-y-1 transition-all duration-300 animate-fade-in"
        style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl ${colorStyles[color]} ring-1 ring-black/5`}>
          <Icon className="w-5 h-5" />
        </div>
        <button className="text-slate-300 hover:text-slate-500 transition-colors">
            <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>
      <div>
         <h3 className="text-3xl font-bold text-slate-900 tracking-tight">{value}</h3>
         <p className="text-sm font-medium text-slate-500 mt-1">{title}</p>
      </div>
      <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
        <div className={`flex items-center text-xs font-semibold px-2 py-1 rounded-full ${trend === 'up' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
            {trend === 'up' ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
            {trendValue}
        </div>
        <span className="text-xs text-slate-400 font-medium">vs last month</span>
      </div>
    </div>
  );
};

// A Pure CSS Chart Placeholder that looks realistic
const cssBarChart = (
    <div className="flex items-end justify-between h-52 gap-2 mt-4 px-2">
      {[35, 60, 45, 80, 55, 75, 50, 90, 65, 85, 95, 70, 45, 60, 50].map((h, i) => (
         <div key={i} className="w-full bg-blue-50 rounded-t-sm relative group cursor-pointer transition-all hover:bg-blue-100">
             <div 
                className="absolute bottom-0 w-full bg-indigo-500 rounded-t-sm transition-all duration-500 group-hover:bg-indigo-600"
                style={{ height: `${h}%`, opacity: 0.8 }}
             ></div>
             {/* Tooltip */}
             <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                {h * 12} calls
             </div>
         </div>
      ))}
    </div>
);

const cssAreaChart = (
    <div className="relative h-52 mt-4 overflow-hidden rounded-lg bg-slate-50 border border-slate-100 group">
        <div className="absolute inset-0 flex items-end">
            <svg viewBox="0 0 100 50" preserveAspectRatio="none" className="w-full h-full text-blue-500 fill-current opacity-10">
                <path d="M0,50 L0,30 Q25,10 50,25 T100,20 L100,50 Z" />
            </svg>
             <svg viewBox="0 0 100 50" preserveAspectRatio="none" className="w-full h-full text-blue-600 stroke-current fill-none stroke-2 absolute inset-0">
                <path d="M0,30 Q25,10 50,25 T100,20" />
            </svg>
        </div>
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium flex flex-col items-center opacity-70 group-hover:opacity-0 transition-opacity">
            <Activity className="w-8 h-8 mb-2 opacity-50" />
            <span>Interactive Chart Area</span>
        </div>
    </div>
);


const Dashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    mockApi.getStats().then(setStats);
  }, []);

  if (!stats) return (
     <PageContainer title="Dashboard">
        <div className="flex justify-center items-center h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
    </PageContainer>
  );

  return (
    <PageContainer title="Overview">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
            title="Total Agents" delay={0} value={stats.totalAgents} 
            icon={Users} color="blue" trend="up" trendValue="+12%"
        />
        <StatCard 
            title="Active Calls" delay={100} value={stats.activeCalls} 
            icon={PhoneCall} color="green" trend="up" trendValue="+5%"
        />
        <StatCard 
            title="Total Calls" delay={200} value={stats.totalCalls} 
            icon={Phone} color="purple" trend="up" trendValue="+8%"
        />
        <StatCard 
            title="Error Rate" delay={300} value={`${stats.errors}%`} 
            icon={AlertCircle} color="red" trend="down" trendValue="-2%"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-bold text-slate-800">Call Volume Trends</h3>
                    <p className="text-sm text-slate-500">Daily call processing volume over last 30 days</p>
                </div>
                <select className="text-sm border-gray-200 rounded-lg text-slate-600 focus:ring-blue-500 focus:border-blue-500">
                    <option>Last 30 Days</option>
                    <option>Last 7 Days</option>
                </select>
            </div>
            {cssBarChart}
        </div>

        {/* Secondary Card (Agent Performance) */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col">
             <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-800">Agent Efficiency</h3>
                <p className="text-sm text-slate-500">Average handling time vs. success</p>
            </div>
            {cssAreaChart}
            <div className="mt-auto pt-6 space-y-4">
                <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                        <span className="text-slate-600">Neural-1 Voice</span>
                    </div>
                    <span className="font-semibold text-slate-900">92%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5">
                    <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: '92%' }}></div>
                </div>

                <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                         <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                        <span className="text-slate-600">Neural-2 Voice</span>
                    </div>
                    <span className="font-semibold text-slate-900">85%</span>
                </div>
                 <div className="w-full bg-slate-100 rounded-full h-1.5">
                    <div className="bg-blue-400 h-1.5 rounded-full" style={{ width: '85%' }}></div>
                </div>
            </div>
        </div>
      </div>

      {/* Recent Activity Table (Simplified for Dash) */}
      <div className="mt-8 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-50 flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-800">Recent Live Calls</h3>
            <button className="text-sm text-blue-600 font-medium hover:text-blue-700">View All Logs</button>
        </div>
        <div className="p-0">
             <table className="w-full text-left border-collapse">
                <tbody>
                    {[1,2,3].map((_, i) => (
                        <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                            <td className="p-5">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 text-xs rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500">
                                        ID
                                    </div>
                                    <div>
                                        <div className="font-medium text-slate-900">Incoming Call (+1 555...)</div>
                                        <div className="text-xs text-slate-500">Processed by Customer Support Bot</div>
                                    </div>
                                </div>
                            </td>
                            <td className="p-5 text-right">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                    Completed
                                </span>
                            </td>
                            <td className="p-5 text-right text-sm text-slate-500 font-mono">
                                2m 45s
                            </td>
                        </tr>
                    ))}
                </tbody>
             </table>
        </div>
      </div>
    </PageContainer>
  );
};

export default Dashboard;
