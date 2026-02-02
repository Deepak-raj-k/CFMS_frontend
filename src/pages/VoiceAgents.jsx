import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Eye, Edit2, Play, Mic, Search, Filter, Trash2, MoreHorizontal, ChevronDown } from 'lucide-react';
import PageContainer from '../components/layout/PageContainer';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Select } from '../components/ui/Select';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/Table';
import VoiceSelectionModal from '../components/VoiceSelectionModal'; // Import Voice Modal
import { agentApi } from '../services/agent.api';
import { retellApi } from '../services/retell.api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const VoiceAgents = () => {
    const navigate = useNavigate();
    const { user, loading: authLoading } = useAuth();
    const { success, error: toastError } = useToast();
    const [agents, setAgents] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Search & Filter
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    // State for modal and form
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false); // Voice Modal State
    const [modalMode, setModalMode] = useState('create'); // 'create' | 'view' | 'edit'
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedAgentId, setSelectedAgentId] = useState(null);
    const [isGenerated, setIsGenerated] = useState(false); // Track if prompt is generated
    
    // Form State
    const initialFormState = {
        eventTitle: '',
        agentName: '',
        orgName: '', 
        maxCallDuration: '10', 
        whoStarts: 'agent',
        voice: '',
        voiceMailMessage: '',
        callerData: '',
        completeMessage: '',
        model: '',
        version: '',
        llmId: '',
        lastModified: '',
        toolCount: 0,
        strictMode: '',
        llmStatus: '',
        kbConfig: ''
    };
    const [formData, setFormData] = useState(initialFormState);

    useEffect(() => {
        if (!authLoading) {
            if (user) {
                loadAgents();
            } else {
                setIsLoading(false);
            }
        }
    }, [user, authLoading]);

    // InitialOrgName
    useEffect(() => {
        if (isModalOpen && modalMode === 'create' && user) {
            setFormData(prev => ({ 
                ...prev, 
                orgName: user.organizationName || user.company || 'My Organization' 
            }));
        }
    }, [isModalOpen, modalMode, user]);

    const loadAgents = async () => {
        const userId = user?.id || user?.userId || user?._id;
        if (!userId) {
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        console.log("loadAgents - User Object:", user);
        console.log("loadAgents - User Role:", user?.role);
        
        try {
            let response;
            const role = user?.role?.name || user?.role || '';
            const roleName = String(role).toUpperCase();
            
            console.log("Detected Role Name:", roleName);

            // Check if user is admin (assuming role_id 1 is admin or role name 'admin')
            if (roleName === 'SUPER_ADMIN' || roleName === 'ADMIN' || roleName === 'SUPERADMIN' || user?.role_id === 1 || user?.roleId === 1) {
                 response = await agentApi.getAdminVoiceAgents();
            } else {
                 response = await agentApi.getVoiceAgents(userId);
            }
            
            if (response?.data?.agents && Array.isArray(response.data.agents)) {
                 // Handle Admin API structure: { data: { agents: [...] } }
                 setAgents(response.data.agents);
            } else if (response?.data && Array.isArray(response.data)) {
                // Handle Standard API structure: { data: [...] }
                setAgents(response.data);
            } else if (Array.isArray(response)) {
                // Handle Direct Array: [...]
                setAgents(response); 
            } else {
                console.warn("Unexpected API response structure:", response);
                setAgents([]);
            }
        } catch (e) {
            console.error("Error in loadAgents:", e);
            toastError("Failed to load voice agents");
            setAgents([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleOpenModal = async (mode, agent = null) => {
        setModalMode(mode);
        setIsGenerated(false);
        
        if (agent) {
             const agentId = agent.id || agent.agent_id; // Use DB ID for fetching
             setSelectedAgentId(agentId); 
             
             // 1. Set Initial Data from List (Fast)
             const vmMessage = agent.voicemail_option?.action?.text || '';
             setFormData({
                eventTitle: agent.agent_name || '', 
                agentName: agent.agent_name || '',
                orgName: user?.organizationName || 'My Organization',
                maxCallDuration: agent.max_call_duration_ms ? Math.floor(agent.max_call_duration_ms / 60000).toString() : '10',
                whoStarts: 'agent', 
                voice: agent.voice_id || '',
                voiceMailMessage: vmMessage, 
                callerData: '', 
                completeMessage: '',
                model: '',
                version: '',
                llmId: '',
                lastModified: '',
                toolCount: 0,
                strictMode: '',
                llmStatus: '',
                kbConfig: ''
             });

             // 2. Fetch Full Details if Edit/View (Slower)
             if (mode !== 'create') {
                try {
                    console.log(`Fetching full details for agent: ${agentId}`);
                    
                    // Parallel Fetch: Agent Details & LLM Details (if applicable)
                    const promises = [agentApi.getVoiceAgent(agentId)];
                    
                    const llmId = agent.response_engine?.llm_id;
                    if (llmId) {
                        console.log(`Fetching LLM details: ${llmId}`);
                        promises.push(retellApi.getLlm(llmId));
                    }

                    const results = await Promise.allSettled(promises);
                    const fullAgent = results[0].status === 'fulfilled' ? results[0].value : {};
                    const llmDetails = (llmId && results[1] && results[1].status === 'fulfilled') ? results[1].value : null;

                    console.log("Full Agent:", fullAgent);
                    console.log("LLM Details:", llmDetails);

                    // Update form
                    setFormData(prev => ({
                        ...prev,
                        completeMessage: llmDetails?.general_prompt || llmDetails?.system_prompt || fullAgent.complete_message || prev.completeMessage,
                        callerData: fullAgent.caller_data || prev.callerData,
                        voiceMailMessage: fullAgent.voicemail_option?.action?.text || prev.voiceMailMessage,
                        model: llmDetails?.model || '',
                        version: llmDetails?.version || '',
                        llmId: llmDetails?.llm_id || '',
                        lastModified: llmDetails?.last_modification_timestamp ? new Date(llmDetails.last_modification_timestamp).toLocaleString() : '',
                        toolCount: llmDetails?.general_tools?.length || 0,
                        strictMode: llmDetails?.tool_call_strict_mode ? 'Enabled' : 'Disabled',
                        llmStatus: llmDetails?.is_published ? 'Published' : 'Draft',
                        kbConfig: llmDetails?.kb_config ? `Enabled (${llmDetails.kb_config.top_k} results)` : 'Disabled',
                        whoStarts: llmDetails?.start_speaker || prev.whoStarts
                    }));

                } catch (err) {
                    console.error("Failed to fetch full details", err);
                }
             }

        } else {
             setSelectedAgentId(null);
             setFormData(initialFormState);
        }
        setIsModalOpen(true);
    };

    const convertToSnakeCase = (str) => {
        return str.trim().toLowerCase().replace(/\s+/g, '_');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (modalMode === 'create') {
                if (!isGenerated) {
                    // --- STEP 1: GENERATE PROMPT ---
                    const fieldsToExtract = formData.callerData
                        ? formData.callerData.split(',').map(f => convertToSnakeCase(f)).filter(Boolean)
                        : [];

                    const generatePayload = {
                        raw_text: formData.completeMessage, 
                        agent_name: formData.agentName,
                        company_name: formData.orgName,
                        fields_to_extract: fieldsToExtract
                    };

                    console.log('Generating Agent Prompt:', generatePayload);
                    const response = await retellApi.generateAgent(generatePayload);
                    
                    const prompt = response.structured_prompt || response.data?.structured_prompt;

                    if (prompt) {
                        setFormData(prev => ({
                            ...prev,
                            completeMessage: prompt 
                        }));
                        setIsGenerated(true); 
                        success('Agent prompt generated! Please review and confirm.');
                    } else {
                        toastError('Failed to generate prompt. Please try again.');
                    }
                } else {
                    // --- STEP 2: CREATE AGENT ---
                    const fieldsToExtract = formData.callerData
                        ? formData.callerData.split(',').map(f => {
                            const snakeName = convertToSnakeCase(f);
                            return {
                                type: "string", 
                                name: snakeName,
                                description: `Extract the user's ${f}`
                            };
                        })
                        : [];

                    const createPayload = {
                        userId: user?.id || user?.userId || user?._id,
                        llm_data: {
                            general_prompt: formData.completeMessage,
                            general_tools: [
                                {
                                    name: "end_call",
                                    type: "end_call",
                                    description: "Ends the call when the conversation is complete..."
                                },
                                {
                                    type: "extract_dynamic_variable",
                                    name: "extract_user_details",
                                    description: "Extract the user's details...",
                                    variables: fieldsToExtract
                                }
                            ],
                            start_speaker: formData.whoStarts
                        },
                        agent_data: {
                            agent_name: formData.agentName,
                            max_call_duration_ms: parseInt(formData.maxCallDuration, 10) * 60000,
                            responsiveness: 1,
                            voice_id: formData.voice,
                            voicemail_option: formData.voiceMailMessage ? {
                                action: {
                                    type: "static_text",
                                    text: formData.voiceMailMessage
                                }
                            } : null,
                            is_published: true,
                            end_call_after_silence_ms: 25000
                        }
                    };

                    console.log('Creating Agent:', createPayload);
                    await retellApi.createAgent(createPayload);
                    success('Agent created successfully');
                    setIsModalOpen(false);
                    setFormData(initialFormState);
                    loadAgents();
                }
            } else if (modalMode === 'edit') {
                 // --- EDIT MODE ---
                 const payload = {
                    agent_name: formData.agentName,
                    voice_id: formData.voice,
                    max_call_duration_ms: parseInt(formData.maxCallDuration, 10) * 60000,
                    voicemail_option: formData.voiceMailMessage ? {
                        action: {
                            type: "static_text",
                            text: formData.voiceMailMessage
                        }
                    } : null,
                 };

                 console.log('Updating Agent:', selectedAgentId, payload);
                 await agentApi.updateAgent(selectedAgentId, payload);
                 success('Agent updated successfully');
                 setIsModalOpen(false);
                 setFormData(initialFormState);
                 loadAgents();
            }

        } catch (err) {
            console.error("Agent action failed", err);
            toastError("An error occurred. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    // Filter Logic
    const filteredAgents = useMemo(() => {
        return agents.filter(agent => {
            const matchesSearch = (agent.agent_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  (agent.agent_id || '').toLowerCase().includes(searchQuery.toLowerCase());
            
            const matchesStatus = statusFilter === 'all' 
                ? true 
                : statusFilter === 'published' ? agent.is_published 
                : !agent.is_published;

            return matchesSearch && matchesStatus;
        });
    }, [agents, searchQuery, statusFilter]);

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    // Reset pagination when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, statusFilter]);

    // Pagination Logic
    const totalPages = Math.ceil(filteredAgents.length / itemsPerPage);
    const paginatedAgents = useMemo(() => {
         const start = (currentPage - 1) * itemsPerPage;
         return filteredAgents.slice(start, start + itemsPerPage);
    }, [filteredAgents, currentPage, itemsPerPage]);


    // UI Helpers
    const isReadOnly = modalMode === 'view';
    const modalTitle = modalMode === 'create' ? 'Create Voice Agent' : modalMode === 'edit' ? 'Edit Voice Agent' : 'Agent Details';

    return (
        <PageContainer 
            title="Voice Agents" 
            subtitle="Manage your AI voice agents and their configurations"
            actions={
                <div className="flex gap-2">
                    <Button variant="outline" onClick={loadAgents} isLoading={isLoading}>
                         Refresh
                    </Button>
                    <Button onClick={() => handleOpenModal('create')} className="gap-2">
                        <Plus className="w-4 h-4" /> Create New Agent
                    </Button>
                </div>
            }
        >
            <Card className="p-0 overflow-hidden border-[var(--color-border)] shadow-sm">
                
                {/* Search & Filter Bar */}
                <div className="p-4 border-b border-[var(--color-border)] flex flex-col sm:flex-row gap-4 justify-between items-center bg-white">
                    <div className="relative w-full sm:w-80">
                        <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
                        <input 
                            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#673DE6]/20 focus:border-[#673DE6]"
                            placeholder="Search agents by name or ID..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg border border-gray-200">
                            <Filter className="w-4 h-4 text-gray-500" />
                            <select 
                                className="bg-transparent text-sm font-medium text-gray-700 outline-none cursor-pointer"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="all">All Status</option>
                                <option value="published">Published</option>
                                <option value="draft">Draft</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-gray-50/50 hover:bg-gray-50/50">
                            <TableHead className="w-[300px]">Agent Name</TableHead>
                            <TableHead>Agent ID</TableHead>
                            <TableHead>Voice ID</TableHead>
                            <TableHead>Engine</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Last Modified</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            Array.from({ length: 5 }).map((_, index) => (
                                <TableRow key={`skeleton-${index}`}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-gray-200 animate-pulse shrink-0" />
                                            <div className="space-y-2">
                                                <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
                                                <div className="h-3 w-20 bg-gray-200 rounded animate-pulse" />
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="h-6 w-24 bg-gray-200 rounded animate-pulse" />
                                    </TableCell>
                                    <TableCell>
                                        <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
                                    </TableCell>
                                    <TableCell>
                                        <div className="h-5 w-16 bg-gray-200 rounded-full animate-pulse" />
                                    </TableCell>
                                    <TableCell>
                                        <div className="h-5 w-16 bg-gray-200 rounded-full animate-pulse" />
                                    </TableCell>
                                    <TableCell>
                                        <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-1">
                                            <div className="h-8 w-8 bg-gray-200 rounded animate-pulse" />
                                            <div className="h-8 w-8 bg-gray-200 rounded animate-pulse" />
                                            <div className="h-8 w-8 bg-gray-200 rounded animate-pulse" />
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : paginatedAgents.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="h-64 text-center">
                                    <div className="flex flex-col items-center justify-center gap-3 text-gray-400">
                                        <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center">
                                            <Mic className="w-8 h-8 opacity-40" />
                                        </div>
                                        <div className="text-center">
                                            <p className="text-gray-900 font-medium">No voice agents found</p>
                                            <p className="text-sm text-gray-500 mt-1">Try adjusting your filters or create a new agent.</p>
                                        </div>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            paginatedAgents.map((agent) => (
                                <TableRow 
                                    key={agent.id} 
                                    className="cursor-pointer hover:bg-gray-50 group transition-colors"
                                    onClick={() => handleOpenModal('view', agent)}
                                >
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-[#673DE6]/10 flex items-center justify-center text-[#673DE6] shrink-0">
                                                <Mic className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <div className="font-semibold text-gray-900 line-clamp-1">{agent.agent_name}</div>
                                                <div className="text-xs text-gray-500">{agent.language}</div>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className="font-mono text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded select-all">
                                            {agent.agent_id ? `${agent.agent_id.substring(0, 10)}...` : '-'}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <span className="text-sm text-gray-600">{agent.voice_id || '-'}</span>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className="text-xs font-normal">
                                            {agent.response_engine?.type || '-'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={agent.is_published ? 'success' : 'default'}>
                                            {agent.is_published ? 'Published' : 'Draft'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-gray-500 text-sm">
                                        {agent.last_modification_timestamp ? new Date(parseInt(agent.last_modification_timestamp)).toLocaleDateString() : '-'}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                                            <Button 
                                                variant="ghost" 
                                                size="icon" 
                                                className="h-8 w-8 text-gray-400 hover:text-[#673DE6] hover:bg-[#673DE6]/5"
                                                onClick={(e) => { e.stopPropagation(); handleOpenModal('view', agent); }}
                                                title="View Details"
                                            >
                                                <Eye className="w-4 h-4" />
                                            </Button>
                                            <Button 
                                                variant="ghost" 
                                                size="icon" 
                                                className="h-8 w-8 text-gray-400 hover:text-blue-600 hover:bg-blue-50"
                                                onClick={(e) => { e.stopPropagation(); handleOpenModal('edit', agent); }}
                                                title="Edit"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </Button>
                                            <Button 
                                                variant="ghost" 
                                                size="icon" 
                                                className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50"
                                                title="Delete"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
                </div>
                
                {/* Pagination Footer */}
                {filteredAgents.length > 0 && (
                    <div className="p-4 border-t border-[var(--color-border)] flex flex-col sm:flex-row gap-4 justify-between items-center bg-gray-50/50">
                        <div className="text-sm text-gray-500">
                            Showing <span className="font-medium text-gray-900">{Math.min((currentPage - 1) * itemsPerPage + 1, filteredAgents.length)}</span> to <span className="font-medium text-gray-900">{Math.min(currentPage * itemsPerPage, filteredAgents.length)}</span> of <span className="font-medium text-gray-900">{filteredAgents.length}</span> results
                        </div>
                        
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-500">Rows per page:</span>
                                <div className="relative">
                                    <select 
                                        className="appearance-none bg-white border border-gray-200 text-gray-700 text-sm rounded-md cursor-pointer pl-3 pr-8 py-1.5 focus:outline-none focus:border-[#673DE6] hover:border-gray-400 transition-colors"
                                        value={itemsPerPage}
                                        onChange={(e) => {
                                            setItemsPerPage(Number(e.target.value));
                                            setCurrentPage(1);
                                        }}
                                    >
                                        <option value={5}>5</option>
                                        <option value={10}>10</option>
                                        <option value={20}>20</option>
                                        <option value={50}>50</option>
                                    </select>
                                    <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                                </div>
                            </div>

                            <div className="flex items-center gap-1">
                                <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                    disabled={currentPage === 1}
                                    className="h-8 px-2"
                                >
                                    Previous
                                </Button>
                                <div className="text-sm font-medium px-2">
                                    Page {currentPage} of {totalPages}
                                </div>
                                <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                    disabled={currentPage === totalPages}
                                    className="h-8 px-2"
                                >
                                    Next
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </Card>

            {/* Create/Edit/View Agent Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={modalTitle}
                size="xl"
                className="max-w-6xl"
            >
                <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        
                        {/* LEFT COLUMN: Configuration (Span 7) */}
                        <div className="lg:col-span-7 space-y-5">
                             {/* Event Title & Agent Name */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <Input 
                                    label="Event Title"
                                    required
                                    placeholder="e.g. Appointment Booking"
                                    value={formData.eventTitle}
                                    onChange={e => setFormData({...formData, eventTitle: e.target.value})}
                                    disabled={isReadOnly}
                                />
                                <Input 
                                    label="Agent Name"
                                    required
                                    placeholder="e.g. Sarah"
                                    value={formData.agentName}
                                    onChange={e => setFormData({...formData, agentName: e.target.value})}
                                    disabled={isReadOnly}
                                />
                            </div>

                            {/* Engine Configuration Details */}
                            {(formData.llmId || formData.model) && (
                                <div className="p-4 bg-white rounded-lg border border-gray-200 shadow-sm space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Engine Configuration</h4>
                                        <Badge variant={formData.llmStatus === 'Published' ? 'success' : 'default'} className="text-[10px]">
                                            {formData.llmStatus}
                                        </Badge>
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-y-4 gap-x-6">
                                        <div>
                                            <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">LLM ID</label>
                                            <p className="text-xs font-mono text-gray-700 truncate" title={formData.llmId}>{formData.llmId || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Model</label>
                                            <p className="text-xs font-medium text-gray-700 uppercase">{formData.model || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Version</label>
                                            <p className="text-xs font-medium text-gray-700">v{formData.version || '0'}</p>
                                        </div>
                                        <div>
                                            <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Strict Mode</label>
                                            <p className="text-xs font-medium text-gray-700">{formData.strictMode || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Start Speaker</label>
                                            <p className="text-xs font-medium text-gray-700 capitalize">{formData.whoStarts || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Tools</label>
                                            <p className="text-xs font-medium text-gray-700">{formData.toolCount || 0} active</p>
                                        </div>
                                        <div>
                                            <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">KB Search</label>
                                            <p className="text-xs font-medium text-gray-700 truncate">{formData.kbConfig || 'Disabled'}</p>
                                        </div>
                                        <div>
                                            <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Last Updated</label>
                                            <p className="text-[10px] text-gray-500">{formData.lastModified || 'N/A'}</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Organization & Max Duration */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <Input 
                                    label="Organization Name"
                                    disabled={isReadOnly}
                                    value={formData.orgName}
                                    onChange={e => setFormData({...formData, orgName: e.target.value})}
                                />
                                <Input 
                                    label="Max Call Duration (Minutes)"
                                    type="number"
                                    required
                                    min="1"
                                    max="60"
                                    value={formData.maxCallDuration}
                                    onChange={e => setFormData({...formData, maxCallDuration: e.target.value})}
                                    disabled={isReadOnly}
                                />
                            </div>

                            {/* Who Starts & Voice */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <Select 
                                    label="Who should start?"
                                    required
                                    options={[
                                        { value: 'agent', label: 'Agent' },
                                        { value: 'user', label: 'User' }
                                    ]}
                                    value={formData.whoStarts}
                                    onChange={e => setFormData({...formData, whoStarts: e.target.value})}
                                    disabled={isReadOnly}
                                />
                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-700">Voice Selection <span className="text-red-500">*</span></label>
                                    <div 
                                        onClick={() => !isReadOnly && setIsVoiceModalOpen(true)}
                                        className={`
                                            w-full px-3 py-2 border rounded-lg bg-white flex items-center justify-between cursor-pointer transition-colors
                                            ${isReadOnly ? 'bg-gray-50 border-gray-200 cursor-not-allowed opacity-75' : 'border-gray-200 hover:border-gray-400 focus:ring-2 focus:ring-[#673DE6]/20'}
                                        `}
                                    >
                                        <span className={formData.voice ? 'text-gray-900' : 'text-gray-400'}>
                                            {formData.voice || 'Select a voice...'}
                                        </span>
                                        <ChevronDown className="w-4 h-4 text-gray-400" />
                                    </div>
                                </div>
                            </div>
                            
                            {/* Voicemail */}
                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-[var(--color-text-secondary)]">Voicemail Message</label>
                                <textarea 
                                    rows="3"
                                    placeholder="Message to leave if sent to voicemail..."
                                    className="flex w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-50"
                                    value={formData.voiceMailMessage}
                                    onChange={e => setFormData({...formData, voiceMailMessage: e.target.value})}
                                    disabled={isReadOnly}
                                />
                            </div>

                            {/* Data to Collect */}
                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-[var(--color-text-secondary)]">Data to Collect from Caller</label>
                                <textarea 
                                    rows="3"
                                    placeholder="e.g. Name, Email, Preferred Time..."
                                    className="flex w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-50"
                                    value={formData.callerData}
                                    onChange={e => setFormData({...formData, callerData: e.target.value})}
                                    disabled={isReadOnly}
                                />
                            </div>
                        </div>

                        {/* RIGHT COLUMN: Prompt (Span 5) */}
                        <div className="lg:col-span-5 flex flex-col min-h-[500px]">
                            <div className="space-y-1.5 flex flex-col h-full">
                                <label className="text-sm font-medium text-[var(--color-text-secondary)]">Complete Message / Objective</label>
                                <div className="relative flex-1">
                                    <textarea 
                                        required
                                        placeholder="Describe the full objective and flow of the call..."
                                        className="absolute inset-0 w-full h-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm font-mono placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-50 resize-none leading-relaxed"
                                        value={formData.completeMessage}
                                        onChange={e => setFormData({...formData, completeMessage: e.target.value})}
                                        disabled={isReadOnly}
                                    />
                                </div>
                                <p className="text-xs text-gray-400 italic">
                                    The AI agent uses this objective to structure the conversation.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="flex justify-end gap-3 pt-6 border-t border-[var(--color-border)]">
                        <Button 
                            type="button" 
                            variant="ghost" 
                            onClick={() => setIsModalOpen(false)}
                            disabled={isSubmitting}
                        >
                            {isReadOnly ? 'Close' : 'Cancel'}
                        </Button>
                        {!isReadOnly && (
                            <Button 
                                type="submit" 
                                disabled={isSubmitting}
                                className="gap-2"
                            >
                                {isSubmitting ? (
                                    <>Saving...</>
                                ) : (
                                    <>
                                        {modalMode === 'create' ? <Play className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />} 
                                        {modalMode === 'create' ? (!isGenerated ? 'Generate Agent' : 'Create Agent') : 'Save Changes'}
                                    </>
                                )}
                            </Button>
                        )}
                    </div>
                </form>
            </Modal>
            
            {/* Voice Selection Modal */}
            <VoiceSelectionModal 
                isOpen={isVoiceModalOpen} 
                onClose={() => setIsVoiceModalOpen(false)} 
                onSelect={(voice) => {
                    setFormData(prev => ({ ...prev, voice: voice.voice_id }));
                    setIsVoiceModalOpen(false);
                }}
                selectedVoiceId={formData.voice}
            />
        </PageContainer>
    );
};

export default VoiceAgents;
