import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Activity, MessageSquare, Settings as SettingsIcon, Archive } from 'lucide-react';
import PageContainer from '../components/layout/PageContainer';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Table from '../components/common/Table';
import { agentApi } from '../services/agent.api';

const AgentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [agent, setAgent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('configuration');

  useEffect(() => {
    agentApi.getAgent(id).then(data => {
        setAgent(data);
        setLoading(false);
    }).catch(err => {
        console.error(err);
        setLoading(false);
    });
  }, [id]);

  if (loading) return <PageContainer title="Loading..."><div className="animate-pulse h-64 bg-gray-100 rounded"></div></PageContainer>;
  if (!agent) return <PageContainer title="Error">Agent not found</PageContainer>;

  const tabs = [
    { id: 'configuration', label: 'Configuration', icon: SettingsIcon },
    { id: 'prompts', label: 'Prompts', icon: MessageSquare },
    { id: 'history', label: 'Call History', icon: Activity },
  ];

  return (
    <PageContainer 
      title={agent.name} 
      action={<Button variant="secondary" onClick={() => navigate('/agents')}>Back to List</Button>}
    >
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Header/Banner could go here */}
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xl">
                    {agent.name.charAt(0)}
                </div>
                <div>
                     <h2 className="text-lg font-semibold text-gray-900">{agent.name}</h2>
                     <Badge variant={agent.status === 'Active' ? 'success' : 'neutral'}>{agent.status}</Badge>
                </div>
            </div>
            {/* Edit action could go here */}
        </div>
        
        {/* Tabs */}
        <div className="bg-gray-50 border-b border-gray-200 px-6">
            <nav className="flex space-x-8" aria-label="Tabs">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`
                                flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors
                                ${activeTab === tab.id 
                                    ? 'border-blue-500 text-blue-600' 
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}
                            `}
                        >
                            <Icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    );
                })}
            </nav>
        </div>

        {/* Content */}
        <div className="p-6 min-h-[400px]">
            {activeTab === 'configuration' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-500">Agent Name</label>
                            <p className="mt-1 text-sm text-gray-900 font-medium">{agent.name}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500">Language</label>
                            <p className="mt-1 text-sm text-gray-900">{agent.language}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500">Voice Type</label>
                            <p className="mt-1 text-sm text-gray-900">{agent.voice}</p>
                        </div>
                    </div>
                    <div className="space-y-4">
                         <div>
                            <label className="block text-sm font-medium text-gray-500">Agent ID</label>
                            <p className="mt-1 text-sm text-gray-900 font-mono bg-gray-50 p-2 rounded inline-block">{agent.id}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500">Created On</label>
                            <p className="mt-1 text-sm text-gray-900">{new Date(agent.created).toLocaleString()}</p>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'prompts' && (
                <div className="space-y-6 max-w-3xl">
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                        <h4 className="text-sm font-semibold text-blue-900 mb-2">Greeting Prompt</h4>
                        <p className="text-sm text-blue-800 italic">"{agent.greeting}"</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <h4 className="text-sm font-semibold text-gray-700 mb-2">Fallback Prompt</h4>
                        <p className="text-sm text-gray-600 italic">"I didn't quite catch that. Could you please repeat?" (Default)</p>
                    </div>
                </div>
            )}

            {activeTab === 'history' && (
                 <div className="text-center py-12 text-gray-500">
                    <Archive className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p>No recent calls found for this agent.</p>
                 </div>
            )}
        </div>
      </div>
    </PageContainer>
  );
};

export default AgentDetails;
