import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Phone, PhoneCall, AlertCircle, ArrowUpRight, ArrowDownRight, MoreHorizontal, Activity, Globe } from 'lucide-react';
import PageContainer from '../components/layout/PageContainer';
import { agentApi } from '../services/agent.api';
import { retellApi } from '../services/retell.api';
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
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalAgents: 0,
        totalCalls: 0,
        totalDuration: 0, // in minutes
        successfulCalls: 0,
        successRate: 0
    });
    const [recentCalls, setRecentCalls] = useState([]);
    const [chartData, setChartData] = useState([]);
    const [agentStats, setAgentStats] = useState([]);
    const [sentimentStats, setSentimentStats] = useState({ positive: 0, neutral: 0, negative: 0 });
    const [callTypeStats, setCallTypeStats] = useState({ phone: 0, web: 0 });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                const userId = user.id || user.userId || user._id;
                
                // 1. Determine User Role
                let roleName = 'user';
                if (user?.role) {
                    if (typeof user.role === 'string') {
                        roleName = user.role;
                    } else if (typeof user.role === 'object' && user.role.name) {
                        roleName = user.role.name;
                    }
                }
                const userRole = roleName.toLowerCase();

                // 2. Fetch Agent Count & List (to filter logs)
                let agentCount = 0;
                let agentIds = null;
                try {
                    // Fetch count for KPI
                    const countResponse = await agentApi.getAgentCount(userId);
                    agentCount = countResponse?.data?.count ?? countResponse?.count ?? 0;

                    // Fetch agent list if user is a standard user to filter logs
                    if (userRole === 'user') {
                        const agentResponse = await agentApi.getVoiceAgents(userId);
                        const agents = agentResponse.data || agentResponse;
                        if (Array.isArray(agents)) {
                            agentIds = agents.map(a => a.agent_id).filter(Boolean);
                        }
                    }
                } catch (cntErr) {
                    console.error("Failed to fetch agent info", cntErr);
                }

                // 3. Fetch Call Logs from Retell with Filter
                let calls = [];
                try {
                    const filter = agentIds && agentIds.length > 0 ? { agent_id: agentIds } : null;
                    
                    // If user is a 'user' but has NO agents, we don't even need to hit the API, distance is 0
                    if (userRole === 'user' && (!agentIds || agentIds.length === 0)) {
                        calls = [];
                    } else {
                        calls = await retellApi.getCallLogs(filter);
                    }
                } catch (callErr) {
                    console.error("Failed to fetch call logs", callErr);
                }

                if (Array.isArray(calls)) {
                    // Calculate Stats
                    const totalCalls = calls.length;
                    const successfulCalls = calls.filter(c => c.call_analysis?.call_successful).length;
                    const totalDurationMs = calls.reduce((acc, c) => acc + (c.duration_ms || 0), 0);
                    const successRate = totalCalls > 0 ? Math.round((successfulCalls / totalCalls) * 100) : 0;

                    setStats({
                        totalAgents: agentCount,
                        totalCalls,
                        totalDuration: Math.round(totalDurationMs / 60000), // convert to minutes
                        successfulCalls,
                        successRate
                    });

                    // Prepare Recent Calls (top 5)
                    setRecentCalls(calls.slice(0, 5));

                    // Prepare Chart Data (30 days to match label)
                    const dayMap = {};
                    const today = new Date();
                    
                    // Helper to get local YYYY-MM-DD
                    const getLocalDateStr = (date) => {
                        const year = date.getFullYear();
                        const month = String(date.getMonth() + 1).padStart(2, '0');
                        const day = String(date.getDate()).padStart(2, '0');
                        return `${year}-${month}-${day}`;
                    };

                    for (let i = 29; i >= 0; i--) {
                        const date = new Date(today);
                        date.setDate(today.getDate() - i);
                        const dateStr = getLocalDateStr(date);
                        dayMap[dateStr] = 0;
                    }

                    // Group by Agent, Sentiment, and Call Type
                    const agentMap = {};
                    const sentiments = { positive: 0, neutral: 0, negative: 0 };
                    const types = { phone: 0, web: 0 };

                    calls.forEach(call => {
                        // Chart Mapping - using local date to match map initialization
                        const dateStr = getLocalDateStr(new Date(call.start_timestamp));
                        if (dayMap[dateStr] !== undefined) {
                            dayMap[dateStr]++;
                        }

                        // Agent Aggregation
                        const aName = call.agent_name || 'General Agent';
                        if (!agentMap[aName]) {
                            agentMap[aName] = { name: aName, total: 0, successful: 0 };
                        }
                        agentMap[aName].total++;
                        if (call.call_analysis?.call_successful) {
                            agentMap[aName].successful++;
                        }

                        // Sentiment Aggregation
                        const sentiment = (call.call_analysis?.user_sentiment || '').toLowerCase();
                        if (sentiment.includes('positive')) sentiments.positive++;
                        else if (sentiment.includes('negative')) sentiments.negative++;
                        else sentiments.neutral++;

                        // Call Type Aggregation
                        if (call.call_type === 'web_call') types.web++;
                        else types.phone++;
                    });

                    const chartValues = Object.values(dayMap);
                    const maxVal = Math.max(...chartValues, 1);
                    setChartData(chartValues.map(val => ({
                        count: val,
                        height: (val / maxVal) * 100
                    })));

                    setSentimentStats(sentiments);
                    setCallTypeStats(types);

                    // Format Agent Stats (top 3)
                    const formattedAgents = Object.values(agentMap)
                        .map(a => ({
                            ...a,
                            rate: Math.round((a.successful / a.total) * 100)
                        }))
                        .sort((a, b) => b.total - a.total)
                        .slice(0, 3);
                    setAgentStats(formattedAgents);
                }

            } catch (err) {
                console.error("Dashboard data load failed", err);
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
                <StatCard title="Total Agents" delay={0} value={stats.totalAgents} icon={Users} color="blue" trend="up" trendValue="+2" />
                <StatCard title="Total Calls" delay={100} value={stats.totalCalls} icon={PhoneCall} color="green" trend="up" trendValue="+8%" />
                <StatCard title="Call Duration" delay={200} value={`${stats.totalDuration}m`} icon={Phone} color="purple" trend="up" trendValue="+15%" />
                <StatCard title="Success Rate" delay={300} value={`${stats.successRate}%`} icon={Activity} color="red" trend="up" trendValue="Live" />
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
                    <div className="flex items-end justify-between h-52 gap-1 mt-4 px-2">
                        {chartData.map((item, i) => (
                            <div key={i} className="flex-1 bg-[var(--color-primary)]/5 rounded-t-sm relative group cursor-pointer transition-all hover:bg-[var(--color-primary)]/10 min-h-[4px]">
                                <div 
                                    className="absolute bottom-0 w-full bg-[var(--color-primary)] rounded-t-sm transition-all duration-500 group-hover:bg-[var(--color-primary-hover)]"
                                    style={{ height: `${Math.max(item.height, 2)}%`, opacity: 0.8 }}
                                ></div>
                                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                                    {item.count} calls
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-between mt-2 px-2 text-[10px] text-gray-400 font-medium uppercase tracking-wider">
                        <span>30 Days Ago</span>
                        <span>Today</span>
                    </div>
                </Card>

                {/* Agent Performance */}
                <Card className="flex flex-col">
                     <div className="mb-4">
                        <h3 className="text-lg font-bold text-[var(--color-text-primary)]">Agent Efficiency</h3>
                        <p className="text-sm text-[var(--color-text-secondary)]">Average handling time vs. success</p>
                    </div>
                    {AgentEfficiencyChart}
                    <div className="mt-auto pt-6 space-y-4">
                        {agentStats.map((agent, i) => (
                            <div key={i} className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                    <div className="flex items-center gap-2">
                                        <div className={cn(
                                            "w-2 h-2 rounded-full",
                                            i === 0 ? "bg-[var(--color-primary)]" : i === 1 ? "bg-blue-400" : "bg-teal-400"
                                        )}></div>
                                        <span className="text-[var(--color-text-secondary)] truncate max-w-[150px]">{agent.name}</span>
                                    </div>
                                    <span className="font-semibold text-[var(--color-text-primary)]">{agent.rate}%</span>
                                </div>
                                <div className="w-full bg-[var(--color-background)] rounded-full h-1.5">
                                    <div 
                                        className={cn(
                                            "h-1.5 rounded-full transition-all duration-1000",
                                            i === 0 ? "bg-[var(--color-primary)]" : i === 1 ? "bg-blue-400" : "bg-teal-400"
                                        )} 
                                        style={{ width: `${agent.rate}%` }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                        {agentStats.length === 0 && (
                            <div className="text-center py-4 text-gray-400 text-xs">No agent performance data</div>
                        )}
                    </div>
                </Card>
            </div>
 
            {/* Extended Insights Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
                <Card className="flex flex-col p-5">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Sentiment Overview</h4>
                    <div className="space-y-4">
                        {[
                            { label: 'Positive', count: sentimentStats.positive, color: 'bg-green-500' },
                            { label: 'Neutral', count: sentimentStats.neutral, color: 'bg-yellow-400' },
                            { label: 'Negative', count: sentimentStats.negative, color: 'bg-red-500' }
                        ].map((s) => (
                            <div key={s.label} className="space-y-1">
                                <div className="flex justify-between text-xs">
                                    <span className="font-medium text-gray-600">{s.label}</span>
                                    <span className="text-gray-400">{s.count} calls</span>
                                </div>
                                <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                                    <div className={cn("h-full", s.color)} style={{ width: `${(s.count / (stats.totalCalls || 1)) * 100}%` }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                <Card className="flex flex-col p-5">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Call Source</h4>
                    <div className="flex flex-col items-center justify-center h-full space-y-4">
                        <div className="flex gap-4 w-full">
                            <div className="flex-1 p-3 bg-indigo-50 rounded-xl text-center">
                                <Globe className="w-5 h-5 mx-auto mb-1 text-indigo-600" />
                                <span className="block text-xl font-bold text-indigo-700">{callTypeStats.web}</span>
                                <span className="text-[10px] uppercase font-bold text-indigo-400">Web Calls</span>
                            </div>
                            <div className="flex-1 p-3 bg-blue-50 rounded-xl text-center">
                                <Phone className="w-5 h-5 mx-auto mb-1 text-blue-600" />
                                <span className="block text-xl font-bold text-blue-700">{callTypeStats.phone}</span>
                                <span className="text-[10px] uppercase font-bold text-blue-400">Phone Calls</span>
                            </div>
                        </div>
                    </div>
                </Card>

                <Card className="lg:col-span-2 flex flex-col p-5">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Engagement Quality</h4>
                    <div className="grid grid-cols-2 gap-8 h-full items-center">
                        <div className="space-y-1">
                            <p className="text-3xl font-bold text-gray-800">{stats.successRate}%</p>
                            <p className="text-xs text-gray-400">Average Conversation Success Rate</p>
                        </div>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between text-xs">
                                <span className="text-gray-500">Goal Achievement</span>
                                <span className="text-green-600 font-bold">Excellent</span>
                            </div>
                            <div className="h-2 w-full bg-gray-100 rounded-full">
                                <div className="h-full bg-[var(--color-primary)] rounded-full" style={{ width: `${stats.successRate}%` }}></div>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Recent Live Calls Table */}
            <Card className="mt-8 overflow-hidden p-0 border-[var(--color-border)]">
                <div className="p-6 border-b border-[var(--color-border)] flex justify-between items-center bg-[var(--color-background)]/50">
                    <h3 className="text-lg font-bold text-[var(--color-text-primary)]">Recent Live Calls</h3>
                    <button 
                        onClick={() => navigate('/voice/call-logs')}
                        className="text-sm text-[var(--color-primary)] font-medium hover:text-[var(--color-primary-hover)] transition-colors"
                    >
                        View All Logs
                    </button>
                </div>
                <div className="p-0">
                     <Table>
                        <TableBody>
                            {recentCalls.map((call, i) => (
                                <TableRow key={call.call_id || i} className="hover:bg-gray-50/50">
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 text-xs rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-500">
                                                <Phone className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <div className="font-medium text-[var(--color-text-primary)]">{call.to_number}</div>
                                                <div className="text-xs text-[var(--color-text-secondary)]">Processed by {call.agent_name || 'Agent'}</div>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <span className={cn(
                                            "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium",
                                            call.call_status === 'ended' 
                                                ? "bg-[var(--color-success)]/10 text-[var(--color-success)]"
                                                : "bg-blue-50 text-blue-600"
                                        )}>
                                            {call.call_status === 'ended' && <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-success)]"></span>}
                                            {call.call_status === 'ended' ? 'Completed' : call.call_status}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right text-sm text-[var(--color-text-secondary)] font-mono">
                                        {Math.floor((call.duration_ms || 0) / 1000)}s
                                    </TableCell>
                                </TableRow>
                            ))}
                            {recentCalls.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center py-12 text-gray-500">
                                        No recent calls found
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                     </Table>
                </div>
            </Card>
        </PageContainer>
    );
};

export default UserDashboard;
