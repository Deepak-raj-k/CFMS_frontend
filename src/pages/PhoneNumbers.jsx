import React, { useState, useEffect } from 'react';
import PageContainer from '../components/layout/PageContainer';
import { Card } from '../components/ui/Card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/Table';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { retellApi } from '../services/retell.api';
import { Phone, Search, Plus, RefreshCw, MoreVertical, Settings, Filter, User, Eye } from 'lucide-react';
import { cn } from '../utils/cn';

import BuyNumberModal from '../components/BuyNumberModal';

const PhoneNumbers = () => {
    const [phoneNumbers, setPhoneNumbers] = useState([]);
    const [agentsMap, setAgentsMap] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isBuyModalOpen, setIsBuyModalOpen] = useState(false);
    
    // View Modal State
    const [selectedPhone, setSelectedPhone] = useState(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setIsLoading(true);
        try {
             const [phoneData, agentsData] = await Promise.all([
                retellApi.getPhoneNumbers(),
                retellApi.getAgents()
            ]);

            setPhoneNumbers(Array.isArray(phoneData) ? phoneData : []);

            // Create a lookup map for agents: { agent_id: agent_name }
            const agentLookup = {};
            if (Array.isArray(agentsData)) {
                agentsData.forEach(agent => {
                    agentLookup[agent.agent_id] = agent.agent_name;
                });
            }
            setAgentsMap(agentLookup);

        } catch (error) {
            console.error("Failed to fetch data", error);
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    };

    const handleRefresh = () => {
        setIsRefreshing(true);
        fetchData();
    };

    const handleView = (phone) => {
        setSelectedPhone(phone);
        setIsViewModalOpen(true);
    };

    const filteredNumbers = phoneNumbers.filter(phone => 
        phone.phone_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        phone.phone_number_pretty?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        phone.nickname?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const AgentDisplay = ({ agentId }) => {
        if (!agentId) return <span className="text-gray-400 text-sm">-</span>;
        
        const agentName = agentsMap[agentId];
        
        return (
            <div className="flex flex-col gap-0.5">
                {agentName ? (
                     <>
                        <span className="text-sm font-medium text-gray-900 flex items-center gap-1.5">
                             <User className="w-3 h-3 text-gray-400" />
                            {agentName}
                        </span>
                        <span className="text-[10px] font-mono text-gray-400 ml-4">
                            {agentId.substring(0, 12)}...
                        </span>
                    </>
                ) : (
                    <span className="text-xs font-mono text-gray-600 bg-gray-100 px-2 py-1 rounded w-fit">
                        {agentId.substring(0, 16)}...
                    </span>
                )}
            </div>
        );
    };

    return (
        <PageContainer 
            title="Phone Numbers" 
            subtitle="Manage your virtual phone numbers & agent assignments"
            action={
                <div className="flex items-center gap-3">
                    <Button 
                        variant="outline" 
                        onClick={handleRefresh}
                        className="gap-2"
                        disabled={isRefreshing}
                    >
                        <RefreshCw className={cn("w-4 h-4", isRefreshing && "animate-spin")} />
                        Refresh
                    </Button>
                    <Button className="gap-2" onClick={() => setIsBuyModalOpen(true)}>
                        <Plus className="w-4 h-4" />
                        Add Number
                    </Button>
                </div>
            }
        >
            <div className="space-y-4">
                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-[var(--color-surface)] p-4 rounded-xl border border-[var(--color-border)] shadow-sm">
                    <div className="relative w-full sm:w-80">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input 
                            placeholder="Search numbers or nicknames..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 bg-white"
                        />
                    </div>
                     <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Filter className="w-4 h-4" />
                        <span>{filteredNumbers.length} numbers found</span>
                    </div>
                </div>

                {/* Table */}
                <Card className="p-0 overflow-hidden border-[var(--color-border)] shadow-sm">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gray-50 hover:bg-gray-50">
                                <TableHead>Phone Number</TableHead>
                                <TableHead>Nickname</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Inbound Agent</TableHead>
                                <TableHead>Outbound Agent</TableHead>
                                <TableHead>Last Modified</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                Array(3).fill(0).map((_, index) => (
                                    <TableRow key={index}>
                                        <TableCell><div className="h-4 bg-gray-200 rounded w-32 animate-pulse" /></TableCell>
                                        <TableCell><div className="h-4 bg-gray-200 rounded w-24 animate-pulse" /></TableCell>
                                        <TableCell><div className="h-5 bg-gray-200 rounded w-16 animate-pulse" /></TableCell>
                                        <TableCell><div className="h-4 bg-gray-200 rounded w-40 animate-pulse" /></TableCell>
                                        <TableCell><div className="h-4 bg-gray-200 rounded w-40 animate-pulse" /></TableCell>
                                        <TableCell><div className="h-4 bg-gray-200 rounded w-32 animate-pulse" /></TableCell>
                                        <TableCell><div className="h-8 bg-gray-200 rounded w-8 ml-auto animate-pulse" /></TableCell>
                                    </TableRow>
                                ))
                            ) : filteredNumbers.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="h-40 text-center text-gray-500">
                                        <div className="flex flex-col items-center justify-center gap-3">
                                            <div className="p-3 bg-gray-100 rounded-full">
                                                <Phone className="w-6 h-6 text-gray-400" />
                                            </div>
                                            <p className="font-medium">No phone numbers found</p>
                                            <p className="text-xs text-gray-400">Try adjusting your filters or buy a new number.</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredNumbers.map((phone) => (
                                    <TableRow key={phone.phone_number} className="group hover:bg-gray-50/50">
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                                                    <Phone className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-900 font-mono text-sm">
                                                        {phone.phone_number_pretty}
                                                    </p>
                                                    <p className="text-xs text-gray-500 font-mono">
                                                        {phone.phone_number}
                                                    </p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {phone.nickname ? (
                                                <span className="text-sm text-gray-900 font-medium">{phone.nickname}</span>
                                            ) : (
                                                <span className="text-xs text-gray-400 italic">No nickname</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="capitalize">
                                                {phone.phone_number_type}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <AgentDisplay agentId={phone.inbound_agent_id} />
                                        </TableCell>
                                        <TableCell>
                                            <AgentDisplay agentId={phone.outbound_agent_id} />
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-sm text-gray-500">
                                                {new Date(phone.last_modification_timestamp).toLocaleDateString()}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-1">
                                                <Button 
                                                    variant="ghost" 
                                                    size="sm" 
                                                    className="h-8 w-8 p-0 text-gray-500 hover:text-blue-600"
                                                    onClick={() => handleView(phone)}
                                                    title="View Details"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </Card>
            </div>

            <BuyNumberModal 
                isOpen={isBuyModalOpen}
                onClose={() => setIsBuyModalOpen(false)}
            />

            {/* View Details Modal */}
            <Modal
                isOpen={isViewModalOpen}
                onClose={() => setIsViewModalOpen(false)}
                title="Phone Number Details"
            >
                {selectedPhone && (
                    <div className="space-y-6">
                        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                            <div className="p-3 bg-white rounded-lg shadow-sm">
                                <Phone className="w-6 h-6 text-[#673DE6]" />
                            </div>
                            <div>
                                <h4 className="text-lg font-bold text-gray-900 font-mono">{selectedPhone.phone_number_pretty}</h4>
                                <p className="text-sm text-gray-500 font-mono">{selectedPhone.phone_number}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Nickname</label>
                                <p className="text-gray-900 font-medium">{selectedPhone.nickname || 'N/A'}</p>
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</label>
                                <p className="text-gray-900 font-medium capitalize">{selectedPhone.phone_number_type}</p>
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Last Modified</label>
                                <p className="text-gray-900 font-medium">{new Date(selectedPhone.last_modification_timestamp).toLocaleString()}</p>
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Area Code</label>
                                <p className="text-gray-900 font-medium">{selectedPhone.area_code || 'N/A'}</p>
                            </div>
                        </div>

                        <div className="space-y-3 pt-4 border-t border-gray-100">
                            <h5 className="font-semibold text-gray-900">Agent Configuration</h5>
                            
                            <div className="grid grid-cols-1 gap-3">
                                <div className="p-3 border border-gray-200 rounded-lg">
                                    <label className="text-xs text-gray-500 mb-1 block">Inbound Agent</label>
                                    <div className="flex items-center gap-2">
                                        <User className="w-4 h-4 text-gray-400" />
                                        <span className="font-medium">
                                            {agentsMap[selectedPhone.inbound_agent_id] || 'Not Assigned'}
                                        </span>
                                    </div>
                                    {selectedPhone.inbound_agent_id && (
                                        <div className="text-xs text-gray-400 mt-1 font-mono">{selectedPhone.inbound_agent_id}</div>
                                    )}
                                </div>

                                <div className="p-3 border border-gray-200 rounded-lg">
                                    <label className="text-xs text-gray-500 mb-1 block">Outbound Agent</label>
                                    <div className="flex items-center gap-2">
                                        <User className="w-4 h-4 text-gray-400" />
                                        <span className="font-medium">
                                            {agentsMap[selectedPhone.outbound_agent_id] || 'Not Assigned'}
                                        </span>
                                    </div>
                                    {selectedPhone.outbound_agent_id && (
                                        <div className="text-xs text-gray-400 mt-1 font-mono">{selectedPhone.outbound_agent_id}</div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end pt-2">
                            <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>Close</Button>
                        </div>
                    </div>
                )}
            </Modal>
        </PageContainer>
    );
};

export default PhoneNumbers;
