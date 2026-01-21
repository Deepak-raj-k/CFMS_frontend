import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, MessageCircle, Send, TrendingUp, Users as UsersIcon } from 'lucide-react';
import PageContainer from '../../components/layout/PageContainer';
import { Card } from '../../components/ui/Card';


const WhatsappDashboard = () => {
    const navigate = useNavigate();
    const [dashboardData, setDashboardData] = React.useState(null);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState(null);

    React.useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/whatsapp/conversations`);
                if (!response.ok) {
                    throw new Error('Failed to fetch dashboard data');
                }
                const data = await response.json();
                setDashboardData(data);
            } catch (err) {
                console.error("Error fetching dashboard data:", err);
                setError(err.message);
                // For demonstration if API fails/not running, we might want to handle it visually
                // But specifically asked to use endpoint, so we rely on it.
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Calculate Stats
    const totalContacts = dashboardData?.total_users || 0;
    
    // Conversations are objects in the JSON, need to count keys
    const conversationsMap = dashboardData?.conversations || {};
    const conversationKeys = Object.keys(conversationsMap);
    const totalConversations = conversationKeys.length;
    
    // Calculate total messages and cost from all conversations
    let totalMessages = 0;
    let totalCost = 0;
    
    conversationKeys.forEach(key => {
        const conv = conversationsMap[key];
        if (conv.messages) {
            totalMessages += conv.messages.length;
        }
        if (conv.total_conversation_cost_usd) {
            totalCost += conv.total_conversation_cost_usd;
        }
    });

    const stats = [
        { 
            label: 'Total Contacts', 
            value: totalContacts, 
            icon: Users, 
            color: 'text-blue-600', 
            bg: 'bg-blue-50',
            link: '/whatsapp/contacts'
        },
        { 
            label: 'Active Conversations', 
            value: totalConversations, 
            icon: MessageCircle, 
            color: 'text-green-600', 
            bg: 'bg-green-50',
            link: '/whatsapp/conversations'
        },
        { 
            label: 'Messages Sent', 
            value: totalMessages, 
            icon: Send, 
            color: 'text-purple-600', 
            bg: 'bg-purple-50',
            link: '/whatsapp/campaigns'
        },
        { 
            label: 'Total Cost (USD)', 
            value: `$${totalCost.toFixed(4)}`, 
            icon: TrendingUp, 
            color: 'text-orange-600', 
            bg: 'bg-orange-50',
            link: '#'
        }
    ];

    if (loading) {
        return (
            <PageContainer title="WhatsApp Overview" subtitle="Loading dashboard data...">
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
            </PageContainer>
        );
    }

    if (error) {
        return (
             <PageContainer title="WhatsApp Overview" subtitle="Error loading data">
                <div className="flex items-center justify-center h-64 text-red-600">
                    <p>Error: {error}. Please ensure the backend is running.</p>
                </div>
            </PageContainer>
        );
    }

    return (
        <PageContainer 
            title="WhatsApp Overview" 
            subtitle="At a glance view of your WhatsApp activities"
        >
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {stats.map((stat, index) => (
                    <Card 
                        key={index} 
                        className="p-6 cursor-pointer hover:shadow-md transition-shadow border-border"
                        onClick={() => stat.link !== '#' && navigate(stat.link)}
                    >
                        <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${stat.bg}`}>
                                <stat.icon className={`w-6 h-6 ${stat.color}`} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
                                <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            {/* Quick Actions / Recent Contacts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="p-0 border-border overflow-hidden">
                    <div className="p-4 border-b border-border bg-gray-50">
                        <h3 className="font-semibold text-gray-900">Recent Contacts</h3>
                    </div>
                    <div className="p-4">
                        {conversationKeys.length > 0 ? (
                            conversationKeys.slice(0, 5).map(phoneNumber => {
                                // We don't have name/avatar in this specific endpoint structure unless we enrich it.
                                // Using phone number as name for now.
                                const conv = conversationsMap[phoneNumber];
                                const lastMsg = conv.messages && conv.messages.length > 0 
                                    ? conv.messages[conv.messages.length - 1] 
                                    : null;
                                
                                return (
                                    <div key={phoneNumber} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-medium">
                                                U
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">{phoneNumber}</p>
                                                {lastMsg && (
                                                     <p className="text-xs text-gray-500 truncate w-48">
                                                        {lastMsg.message}
                                                     </p>
                                                )}
                                            </div>
                                        </div>
                                        {lastMsg && (
                                            <span className="text-xs text-gray-400">
                                                {new Date(lastMsg.created_at).toLocaleDateString()}
                                            </span>
                                        )}
                                    </div>
                                );
                            })
                        ) : (
                             <div className="text-center py-4 text-gray-500">No active conversations found</div>
                        )}
                    </div>
                </Card>

                <Card className="p-0 border-border overflow-hidden">
                    <div className="p-4 border-b border-border bg-gray-50">
                        <h3 className="font-semibold text-gray-900">Quick Actions</h3>
                    </div>
                    <div className="p-4 grid grid-cols-2 gap-4">
                        <button 
                            onClick={() => navigate('/whatsapp/campaigns')}
                            className="p-4 border border-dashed border-gray-300 rounded-lg hover:bg-gray-50 flex flex-col items-center justify-center gap-2 text-gray-600 hover:text-blue-600 transition-colors"
                        >
                            <Send className="w-6 h-6" />
                            <span className="text-sm font-medium">New Campaign</span>
                        </button>
                        <button 
                             onClick={() => navigate('/whatsapp/contacts')}
                            className="p-4 border border-dashed border-gray-300 rounded-lg hover:bg-gray-50 flex flex-col items-center justify-center gap-2 text-gray-600 hover:text-green-600 transition-colors"
                        >
                            <UsersIcon className="w-6 h-6" />
                            <span className="text-sm font-medium">Add Contact</span>
                        </button>
                    </div>
                </Card>
            </div>
        </PageContainer>
    );
};

export default WhatsappDashboard; 