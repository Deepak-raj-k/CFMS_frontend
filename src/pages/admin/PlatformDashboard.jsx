import React, { useEffect, useState } from 'react';
import { Users, DollarSign, Activity, TrendingUp, ArrowUpRight, ArrowDownRight, MoreHorizontal } from 'lucide-react';
import PageContainer from '../../components/layout/PageContainer';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Table, TableBody, TableCell, TableRow } from '../../components/ui/Table';
import { cn } from '../../utils/cn';
import { agentApi } from '../../services/agent.api';

const StatCard = ({ title, value, icon: Icon, trend, trendValue, color, delay }) => {
  const colorStyles = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-[var(--color-success)]/10 text-[var(--color-success)]",
    purple: "bg-[var(--color-primary)]/10 text-[var(--color-primary)]",
    orange: "bg-orange-50 text-orange-600"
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

const PlatformGrowthChart = (
    <div className="flex items-end justify-between h-52 gap-2 mt-4 px-2">
      {[45, 50, 60, 70, 80, 85, 90, 85, 95, 100, 90, 85, 80, 75, 70].map((h, i) => (
         <div key={i} className="w-full bg-purple-50 rounded-t-sm relative group cursor-pointer transition-all hover:bg-purple-100">
             <div 
                className="absolute bottom-0 w-full bg-purple-600 rounded-t-sm transition-all duration-500 group-hover:bg-purple-700"
                style={{ height: `${h}%`, opacity: 0.8 }}
             ></div>
             <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-purple-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                {h * 5} new users
             </div>
         </div>
      ))}
    </div>
);

const RevenueChart = (
    <div className="relative h-52 mt-4 overflow-hidden rounded-lg bg-[var(--color-background)] border border-[var(--color-border)] group">
        <div className="absolute inset-0 flex items-end">
            <svg viewBox="0 0 100 50" preserveAspectRatio="none" className="w-full h-full text-green-500 fill-current opacity-10">
                <path d="M0,50 L0,40 Q25,20 50,35 T100,10 L100,50 Z" />
            </svg>
             <svg viewBox="0 0 100 50" preserveAspectRatio="none" className="w-full h-full text-green-600 stroke-current fill-none stroke-2 absolute inset-0">
                <path d="M0,40 Q25,20 50,35 T100,10" />
            </svg>
        </div>
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[var(--color-text-secondary)] text-sm font-medium flex flex-col items-center opacity-70 group-hover:opacity-0 transition-opacity">
            <DollarSign className="w-8 h-8 mb-2 opacity-50" />
            <span>Revenue Trends</span>
        </div>
    </div>
);

const PlatformDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalAgents: 0,
        totalUsers: 0,
        activeUsers: 0,
        totalRevenue: '$0.00'
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                // TODO: Replace with actual admin stats API call
                // const data = await adminApi.getPlatformStats();
                
                let agentCount = 0;
                try {
                    const userId = user.id || user.userId || user._id; // robust ID check
                    const response = await agentApi.getAgentCount(userId);
                    // Check if response has data property format or direct
                    // The user said response format is: { data: { count: 15 } }
                    if (response && response.data && typeof response.data.count !== 'undefined') {
                        agentCount = response.data.count;
                    } else if (response && typeof response.count !== 'undefined') {
                        agentCount = response.count;
                    }
                } catch (err) {
                    console.error("Failed to fetch agent count", err);
                }

                setStats({
                    totalAgents: agentCount,
                    totalUsers: 156,
                    activeUsers: 89,
                    totalRevenue: '$12,450'
                });
            } catch (err) {
                console.error("Platform dashboard data fetch failed", err);
            } finally {
                setIsLoading(false);
            }
        };

        if (user) {
            loadData();
        }
    }, [user]);

    if (isLoading) return (
             <PageContainer title="Platform Dashboard">
                <div className="flex justify-center items-center h-96">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-primary)]"></div>
                </div>
            </PageContainer>
    );

    if (!user) return null;

    return (
        <PageContainer title="Platform Overview" subtitle="Monitor your platform performance and growth.">
            {/* Admin Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard title="Total Agents" delay={0} value={stats.totalAgents} icon={Users} color="blue" trend="up" trendValue="+12%" />
                <StatCard title="Total Users" delay={100} value={stats.totalUsers} icon={Users} color="purple" trend="up" trendValue="+18%" />
                <StatCard title="Active Users" delay={200} value={stats.activeUsers} icon={Activity} color="green" trend="up" trendValue="+8%" />
                <StatCard title="Total Revenue" delay={300} value={stats.totalRevenue} icon={DollarSign} color="orange" trend="up" trendValue="+15%" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Platform Growth Chart */}
                <Card className="lg:col-span-2">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-bold text-[var(--color-text-primary)]">Platform Growth</h3>
                            <p className="text-sm text-[var(--color-text-secondary)]">New users and subscription trends</p>
                        </div>
                        <select className="text-sm border-[var(--color-border)] rounded-lg text-[var(--color-text-secondary)] focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] outline-none px-3 py-1.5">
                            <option>Last 30 Days</option>
                            <option>Last Quarter</option>
                            <option>Last Year</option>
                        </select>
                    </div>
                    {PlatformGrowthChart}
                </Card>

                {/* Revenue Distribution */}
                <Card className="flex flex-col">
                     <div className="mb-4">
                        <h3 className="text-lg font-bold text-[var(--color-text-primary)]">Revenue Distribution</h3>
                        <p className="text-sm text-[var(--color-text-secondary)]">By subscription plan</p>
                    </div>
                    {RevenueChart}
                    <div className="mt-auto pt-6 space-y-4">
                        <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-green-600"></div>
                                <span className="text-[var(--color-text-secondary)]">Enterprise</span>
                            </div>
                            <span className="font-semibold text-[var(--color-text-primary)]">65%</span>
                        </div>
                        <div className="w-full bg-[var(--color-background)] rounded-full h-1.5">
                            <div className="bg-green-600 h-1.5 rounded-full" style={{ width: '65%' }}></div>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                                <span className="text-[var(--color-text-secondary)]">Pro Plan</span>
                            </div>
                            <span className="font-semibold text-[var(--color-text-primary)]">25%</span>
                        </div>
                         <div className="w-full bg-[var(--color-background)] rounded-full h-1.5">
                            <div className="bg-blue-400 h-1.5 rounded-full" style={{ width: '25%' }}></div>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                                <span className="text-[var(--color-text-secondary)]">Basic Plan</span>
                            </div>
                            <span className="font-semibold text-[var(--color-text-primary)]">10%</span>
                        </div>
                         <div className="w-full bg-[var(--color-background)] rounded-full h-1.5">
                            <div className="bg-gray-400 h-1.5 rounded-full" style={{ width: '10%' }}></div>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Recent System Events Table */}
            <Card className="mt-8 overflow-hidden p-0 border-[var(--color-border)]">
                <div className="p-6 border-b border-[var(--color-border)] flex justify-between items-center bg-[var(--color-background)]/50">
                    <h3 className="text-lg font-bold text-[var(--color-text-primary)]">Recent System Events</h3>
                    <button className="text-sm text-[var(--color-primary)] font-medium hover:text-[var(--color-primary-hover)]">View All Events</button>
                </div>
                <div className="p-0">
                     <Table>
                        <TableBody>
                            {[
                                { type: 'User Registration', user: 'user_201@example.com', time: '5 min ago' },
                                { type: 'New Subscription', user: 'company_xyz upgraded to Pro', time: '15 min ago' },
                                { type: 'User Registration', user: 'user_202@example.com', time: '32 min ago' }
                            ].map((event, i) => (
                                <TableRow key={i} className="hover:bg-gray-50/50">
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 text-xs rounded-full bg-purple-50 flex items-center justify-center font-bold text-purple-600">
                                                SYS
                                            </div>
                                            <div>
                                                <div className="font-medium text-[var(--color-text-primary)]">{event.type}</div>
                                                <div className="text-xs text-[var(--color-text-secondary)]">{event.user}</div>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-600">
                                            Info
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right text-sm text-[var(--color-text-secondary)] font-mono">
                                        {event.time}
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

export default PlatformDashboard;
