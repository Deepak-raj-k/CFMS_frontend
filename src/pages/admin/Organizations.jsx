import React, { useState, useEffect } from 'react';
import { Plus, Search, MoreVertical, Building2, Calendar, ShieldCheck } from 'lucide-react';
import PageContainer from '../../components/layout/PageContainer';
import Modal from '../../components/common/Modal';
import { clsx } from 'clsx';
import { useToast } from '../../context/ToastContext';

// Organization Management Component
const Organizations = () => {
    const { success, error } = useToast();
    const [organizations, setOrganizations] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '', description: '', domain: '' });

    // Mock Data Loading (Replace with real API later)
    useEffect(() => {
        setIsLoading(true);
        setTimeout(() => {
            setOrganizations([
                { id: 1, name: 'Acme Corp', domain: 'acme.com', userCount: 12, status: 'Active', plan: 'Enterprise' },
                { id: 2, name: 'TechStart Inc', domain: 'techstart.io', userCount: 5, status: 'Active', plan: 'Growth' },
                { id: 3, name: 'Global Solutions', domain: 'globalsol.net', userCount: 45, status: 'Inactive', plan: 'Enterprise' },
            ]);
            setIsLoading(false);
        }, 800);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        // Mock API Call
        setIsLoading(true);
        setTimeout(() => {
            const newOrg = { 
                id: organizations.length + 1, 
                name: formData.name, 
                domain: formData.domain, 
                userCount: 0, 
                status: 'Active', 
                plan: 'Growth' 
            };
            setOrganizations([...organizations, newOrg]);
            setIsModalOpen(false);
            setFormData({ name: '', description: '', domain: '' });
            success('Organization created successfully');
            setIsLoading(false);
        }, 500);
    };

    return (
        <PageContainer 
            title="Organization Management" 
            subtitle="Manage platform organizations and their subscriptions"
            action={
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm shadow-blue-500/20"
                >
                    <Plus className="w-4 h-4" />
                    <span>Add Organization</span>
                </button>
            }
        >
            {/* Stats Overview (Optional) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {[
                     { label: 'Total Organizations', value: organizations.length, color: 'text-blue-600', bg: 'bg-blue-50' },
                     { label: 'Total Users', value: organizations.reduce((acc, curr) => acc + curr.userCount, 0), color: 'text-indigo-600', bg: 'bg-indigo-50' },
                     { label: 'Active Plans', value: organizations.filter(o => o.status === 'Active').length, color: 'text-green-600', bg: 'bg-green-50' }
                ].map((stat, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                            <h3 className="text-2xl font-bold text-slate-800 mt-1">{stat.value}</h3>
                        </div>
                        <div className={clsx("p-3 rounded-xl", stat.bg)}>
                            <Building2 className={clsx("w-6 h-6", stat.color)} />
                        </div>
                    </div>
                ))}
            </div>

            {/* Organizations Table */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-200">
                                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Organization</th>
                                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Domain</th>
                                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Users</th>
                                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Plan</th>
                                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {isLoading ? (
                                <tr>
                                    <td colSpan="6" className="py-12 text-center text-slate-400">Loading...</td>
                                </tr>
                            ) : organizations.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="py-12 text-center text-slate-400">No organizations found</td>
                                </tr>
                            ) : (
                                organizations.map((org) => (
                                    <tr key={org.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="py-4 px-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">
                                                    {org.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-900">{org.name}</p>
                                                    <p className="text-xs text-slate-500">ID: {org.id}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 text-sm text-slate-600">{org.domain}</td>
                                        <td className="py-4 px-6 text-sm text-slate-600">
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                                                <Building2 className="w-3 h-3" /> {org.userCount}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium border border-indigo-100">
                                                {org.plan}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className={clsx(
                                                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border",
                                                org.status === 'Active' ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-slate-100 text-slate-600 border-slate-200"
                                            )}>
                                                <span className={clsx("w-1.5 h-1.5 rounded-full", org.status === 'Active' ? "bg-emerald-500" : "bg-slate-400")}></span>
                                                {org.status}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                                                <MoreVertical className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Create Organization"
                size="md"
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Organization Name</label>
                        <input
                            type="text"
                            required
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none transition-all"
                            placeholder="e.g. Acme Corp"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Domain</label>
                        <input
                            type="text"
                            required
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:outline-none transition-all"
                            placeholder="e.g. acme.com"
                            value={formData.domain}
                            onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                        />
                    </div>
                    
                    <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg text-sm font-medium transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-sm shadow-blue-500/20 transition-all transform active:scale-95"
                        >
                            Create Organization
                        </button>
                    </div>
                </form>
            </Modal>
        </PageContainer>
    );
};

export default Organizations;
