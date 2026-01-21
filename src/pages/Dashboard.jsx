import React, { useEffect, useState } from 'react';
import { Users, Phone, PhoneCall, AlertCircle, ArrowUpRight, ArrowDownRight, MoreHorizontal, Activity } from 'lucide-react';
import PageContainer from '../components/layout/PageContainer';
import { agentApi } from '../services/agent.api';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Table, TableBody, TableCell, TableRow } from '../components/ui/Table';
import { cn } from '../utils/cn';

const StatCard = ({ title, value, icon: Icon, trend, trendValue, color, delay }) => {
  const colorStyles = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-[var(--color-success)]/10 text-[var(--color-success)]",
    purple: "bg-[var(--color-primary)]/10 text-[var(--color-primary)]",
    red: "bg-[var(--color-error)]/10 text-[var(--color-error)]"
  };

  return (
    <Card 
        className="hover:shadow-md hover:-translate-y-1 transition-all duration-300 animate-fade-in border-[var(--color-border)]"
        style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={cn("p-3 rounded-xl ring-1 ring-black/5", colorStyles[color])}>
          <Icon className="w-5 h-5" />
        </div>
        <button className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors">
            <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>
      <div>
         <h3 className="text-3xl font-bold text-[var(--color-text-primary)] tracking-tight">{value}</h3>
         <p className="text-sm font-medium text-[var(--color-text-secondary)] mt-1">{title}</p>
      </div>
      <div className="mt-4 pt-4 border-t border-dashed border-[var(--color-border)] flex items-center justify-between">
        <div className={cn(
            "flex items-center text-xs font-semibold px-2 py-1 rounded-full",
            trend === 'up' ? "bg-[var(--color-success)]/10 text-[var(--color-success)]" : "bg-[var(--color-error)]/10 text-[var(--color-error)]"
        )}>
            {trend === 'up' ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
            {trendValue}
        </div>
        <span className="text-xs text-[var(--color-text-secondary)] font-medium">vs last month</span>
      </div>
    </Card>
  );
};

const CallVolumeChart = (
    <div className="flex items-end justify-between h-52 gap-2 mt-4 px-2">
      {[35, 60, 45, 80, 55, 75, 50, 90, 65, 85, 95, 70, 45, 60, 50].map((h, i) => (
         <div key={i} className="w-full bg-[var(--color-primary)]/5 rounded-t-sm relative group cursor-pointer transition-all hover:bg-[var(--color-primary)]/10">
             <div 
                className="absolute bottom-0 w-full bg-[var(--color-primary)] rounded-t-sm transition-all duration-500 group-hover:bg-[var(--color-primary-hover)]"
                style={{ height: `${h}%`, opacity: 0.8 }}
             ></div>
             <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[var(--color-sidebar)] text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                {h * 12} calls
             </div>
         </div>
      ))}
    </div>
);

const AgentEfficiencyChart = (
    <div className="relative h-52 mt-4 overflow-hidden rounded-lg bg-[var(--color-background)] border border-[var(--color-border)] group">
        <div className="absolute inset-0 flex items-end">
            <svg viewBox="0 0 100 50" preserveAspectRatio="none" className="w-full h-full text-[var(--color-primary)] fill-current opacity-10">
                <path d="M0,50 L0,30 Q25,10 50,25 T100,20 L100,50 Z" />
            </svg>
             <svg viewBox="0 0 100 50" preserveAspectRatio="none" className="w-full h-full text-[var(--color-primary)] stroke-current fill-none stroke-2 absolute inset-0">
                <path d="M0,30 Q25,10 50,25 T100,20" />
            </svg>
        </div>
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[var(--color-text-secondary)] text-sm font-medium flex flex-col items-center opacity-70 group-hover:opacity-0 transition-opacity">
            <Activity className="w-8 h-8 mb-2 opacity-50" />
            <span>Agent Performance</span>
        </div>
    </div>
);

const UserDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalAgents: 0,
        activeCalls: 0,
        totalCalls: 0,
        errors: 0
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                const userId = user.id || user.userId || user._id;
                
                // Fetch Agent Count
                let agentCount = 0;
                try {
                    const countResponse = await agentApi.getAgentCount(userId);
                    if (countResponse && countResponse.data && typeof countResponse.data.count !== 'undefined') {
                        agentCount = countResponse.data.count;
                    } else if (countResponse && typeof countResponse.count !== 'undefined') {
                        agentCount = countResponse.count;
                    }
                } catch (cntErr) {
                    console.error("Failed to fetch agent count", cntErr);
                }

                // Fetch other stats
                const data = await agentApi.getStats().catch(() => null);
                
                setStats({
                    totalAgents: agentCount, // Use fetched count
                    activeCalls: data?.activeCalls || 0,
                    totalCalls: data?.totalCalls || 0,
                    errors: data?.errors || 0
                });
            } catch (err) {
                console.error("User dashboard data fetch failed", err);
                // Set defaults on error, but keep agent count if we got it? 
                // Simplest is to just show what we have or zeros.
                setStats(prev => ({ ...prev, totalAgents: prev.totalAgents || 0, activeCalls: 0, totalCalls: 0, errors: 0 }));
            } finally {
                setIsLoading(false);
            }
        };

        if (user) {
            loadData();
        }
    }, [user]);

    if (isLoading) return (
             <PageContainer title="Dashboard">
                <div className="flex justify-center items-center h-96">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-primary)]"></div>
                </div>
            </PageContainer>
    );

    if (!user) return null;

    return (
        <PageContainer title="My Dashboard" subtitle="Welcome back! Here's your voice operations overview.">
            {/* User Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard title="My Agents" delay={0} value={stats.totalAgents} icon={Users} color="blue" trend="up" trendValue="+12%" />
                <StatCard title="Active Calls" delay={100} value={stats.activeCalls} icon={PhoneCall} color="green" trend="up" trendValue="+5%" />
                <StatCard title="Total Calls" delay={200} value={stats.totalCalls} icon={Phone} color="purple" trend="up" trendValue="+8%" />
                <StatCard title="Error Rate" delay={300} value={`${stats.errors}%`} icon={AlertCircle} color="red" trend="down" trendValue="-2%" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Call Volume Chart */}
                <Card className="lg:col-span-2">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-bold text-[var(--color-text-primary)]">Call Volume Trends</h3>
                            <p className="text-sm text-[var(--color-text-secondary)]">Daily call processing volume over last 30 days</p>
                        </div>
                        <select className="text-sm border-[var(--color-border)] rounded-lg text-[var(--color-text-secondary)] focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] outline-none px-3 py-1.5">
                            <option>Last 30 Days</option>
                            <option>Last 7 Days</option>
                            <option>Today</option>
                        </select>
                    </div>
                    {CallVolumeChart}
                </Card>

                {/* Agent Performance */}
                <Card className="flex flex-col">
                     <div className="mb-4">
                        <h3 className="text-lg font-bold text-[var(--color-text-primary)]">Agent Efficiency</h3>
                        <p className="text-sm text-[var(--color-text-secondary)]">Average handling time vs. success</p>
                    </div>
                    {AgentEfficiencyChart}
                    <div className="mt-auto pt-6 space-y-4">
                        <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-[var(--color-primary)]"></div>
                                <span className="text-[var(--color-text-secondary)]">Neural-1 Voice</span>
                            </div>
                            <span className="font-semibold text-[var(--color-text-primary)]">92%</span>
                        </div>
                        <div className="w-full bg-[var(--color-background)] rounded-full h-1.5">
                            <div className="bg-[var(--color-primary)] h-1.5 rounded-full" style={{ width: '92%' }}></div>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                                <span className="text-[var(--color-text-secondary)]">Neural-2 Voice</span>
                            </div>
                            <span className="font-semibold text-[var(--color-text-primary)]">85%</span>
                        </div>
                         <div className="w-full bg-[var(--color-background)] rounded-full h-1.5">
                            <div className="bg-blue-400 h-1.5 rounded-full" style={{ width: '85%' }}></div>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Recent Live Calls Table */}
            <Card className="mt-8 overflow-hidden p-0 border-[var(--color-border)]">
                <div className="p-6 border-b border-[var(--color-border)] flex justify-between items-center bg-[var(--color-background)]/50">
                    <h3 className="text-lg font-bold text-[var(--color-text-primary)]">Recent Live Calls</h3>
                    <button className="text-sm text-[var(--color-primary)] font-medium hover:text-[var(--color-primary-hover)]">View All Logs</button>
                </div>
                <div className="p-0">
                     <Table>
                        <TableBody>
                            {[
                                { caller: '+1 555-0123', agent: 'Customer Support Bot', status: 'Completed', duration: '2m 45s' },
                                { caller: '+1 555-0124', agent: 'Sales Assistant', status: 'Completed', duration: '1m 32s' },
                                { caller: '+1 555-0125', agent: 'Tech Support', status: 'In Progress', duration: '0m 45s' }
                            ].map((call, i) => (
                                <TableRow key={i} className="hover:bg-gray-50/50">
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 text-xs rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-500">
                                                <Phone className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <div className="font-medium text-[var(--color-text-primary)]">Incoming Call {call.caller}</div>
                                                <div className="text-xs text-[var(--color-text-secondary)]">Processed by {call.agent}</div>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <span className={cn(
                                            "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium",
                                            call.status === 'Completed' 
                                                ? "bg-[var(--color-success)]/10 text-[var(--color-success)]"
                                                : "bg-blue-50 text-blue-600"
                                        )}>
                                            {call.status === 'Completed' && <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-success)]"></span>}
                                            {call.status}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right text-sm text-[var(--color-text-secondary)] font-mono">
                                        {call.duration}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                     </Table>
                </div>
            </Card>
        </PageContainer>
    );
};

export default UserDashboard;
