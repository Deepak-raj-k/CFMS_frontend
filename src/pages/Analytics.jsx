import React from 'react';
import PageContainer from '../components/layout/PageContainer';
import { BarChart3, TrendingUp, Users, Activity } from 'lucide-react';

const MetricCard = ({ title, value, subtext, color }) => (
    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <h3 className="text-gray-500 font-medium text-sm">{title}</h3>
        <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
        <p className={`text-sm mt-2 ${color}`}>{subtext}</p>
    </div>
);

const Analytics = () => {
  return (
    <PageContainer title="Analytics">
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <MetricCard 
                title="Average Call Duration" 
                value="2m 45s" 
                subtext="+15s longer than last week" 
                color="text-amber-600"
            />
            <MetricCard 
                title="Success Rate" 
                value="94.2%" 
                subtext="+2.1% improvement" 
                color="text-green-600"
            />
            <MetricCard 
                title="User Sentiment Score" 
                value="8.5/10" 
                subtext="Based on last 100 calls" 
                color="text-blue-600"
            />
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm h-80 flex flex-col items-center justify-center text-gray-400">
                <BarChart3 className="w-12 h-12 mb-2 opacity-50" />
                <p>Call Volume History (Chart Placeholder)</p>
            </div>
             <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm h-80 flex flex-col items-center justify-center text-gray-400">
                <TrendingUp className="w-12 h-12 mb-2 opacity-50" />
                <p>Agent Performance Trends (Chart Placeholder)</p>
            </div>
       </div>
    </PageContainer>
  );
};

export default Analytics;
