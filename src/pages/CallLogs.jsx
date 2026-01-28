import React, { useEffect, useState } from 'react';
import PageContainer from '../components/layout/PageContainer';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/Table';
import { retellApi } from '../services/retell.api';
import { agentApi } from '../services/agent.api';
import { useAuth } from '../context/AuthContext';
import { Phone, Clock, User, ArrowDownLeft, ArrowUpRight, Eye, Globe, ChevronLeft, ChevronRight, RefreshCw, Play, FileText, Sparkles, DollarSign, Server, AlertCircle } from 'lucide-react';
import { cn } from '../utils/cn';

const CallLogs = () => {
    const [calls, setCalls] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedCall, setSelectedCall] = useState(null);

    const { user, loading: authLoading } = useAuth();

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    useEffect(() => {
        if (!authLoading && user) {
            fetchCalls();
        }
    }, [user, authLoading]);


    const fetchCalls = async () => {
        setIsLoading(true);
        try {
            let filter = null;
            
            // Check User Role - Robust Extraction
            let roleName = 'user';
            if (user?.role) {
                if (typeof user.role === 'string') {
                    roleName = user.role;
                } else if (typeof user.role === 'object' && user.role.name) {
                    roleName = user.role.name;
                }
            }
            const userRole = roleName.toLowerCase();
            const userId = user?.id || user?.userId || user?._id;

            console.log('fetchCalls - User Context:', { user, userRole, userId });

            if (userRole === 'user' && userId) {
                 console.log('Fetching agents for user:', userId);
                 try {
                     const agentResponse = await agentApi.getVoiceAgents(userId);
                     console.log("User Agents Response:", agentResponse);
                     
                     // Handle { success: true, data: [...] } structure
                     const agents = agentResponse.data || agentResponse;
                     
                     if (Array.isArray(agents)) {
                         // Extract agent_id from objects
                         const agentIds = agents.map(a => a.agent_id).filter(Boolean);
                         console.log("Extracted Agent IDs:", agentIds);
                         
                         if (agentIds.length > 0) {
                             filter = { agent_id: agentIds };
                         } else {
                             // No agents found for user, so probably no calls to show
                             setCalls([]);
                             setIsLoading(false);
                             return; 
                         }
                     } else {
                         console.warn("Agents data is not an array", agents);
                         setCalls([]);
                         setIsLoading(false);
                         return;
                     }
                 } catch (err) {
                     console.error("Failed to fetch user agents by ID", err);
                     setCalls([]);
                     setIsLoading(false);
                     return;
                 }
            }

            const data = await retellApi.getCallLogs(filter);
            // Sort by start_timestamp descending (newest first)
            const sortedData = Array.isArray(data) ? [...data].sort((a, b) => b.start_timestamp - a.start_timestamp) : [];
            setCalls(sortedData);
            setCurrentPage(1);
        } catch (error) {
            console.error("Failed to fetch call logs", error);
            setCalls([]);
        } finally {
            setIsLoading(false);
        }
    };

    const formatDuration = (ms) => {
        if (!ms) return '0s';
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}m ${remainingSeconds}s`;
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 4 }).format(amount || 0);
    };

    // Client-side Pagination Logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentCalls = calls.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(calls.length / itemsPerPage);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    const getPageNumbers = () => {
        const pages = [];
        const maxVisiblePages = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }
        return pages;
    };

    return (
        <PageContainer 
            title="Call Logs" 
            subtitle="History of all voice agent interactions"
            action={
                <Button 
                    variant="outline"
                    onClick={fetchCalls}
                    className="gap-2"
                    title="Refresh Logs"
                >
                    <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} />
                    Refresh
                </Button>
            }
        >
            <Card className="p-0 overflow-hidden border-[var(--color-border)] shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-[var(--color-background)] hover:bg-[var(--color-background)]">
                            <TableHead>Call Details</TableHead>
                            <TableHead>Agent</TableHead>
                            <TableHead>Duration</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Timestamp</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            Array(5).fill(0).map((_, index) => (
                                <TableRow key={index}>
                                    <TableCell>
                                        <div className="flex flex-col gap-1">
                                            <div className="h-4 bg-gray-200 rounded w-32 animate-pulse" />
                                            <div className="h-3 bg-gray-100 rounded w-20 animate-pulse" />
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 bg-gray-200 rounded animate-pulse" />
                                            <div className="h-4 bg-gray-200 rounded w-24 animate-pulse" />
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="h-4 bg-gray-200 rounded w-16 animate-pulse" />
                                    </TableCell>
                                    <TableCell>
                                        <div className="h-5 bg-gray-200 rounded w-16 animate-pulse" />
                                    </TableCell>
                                    <TableCell>
                                        <div className="h-4 bg-gray-200 rounded w-32 animate-pulse" />
                                    </TableCell>
                                    <TableCell>
                                        <div className="h-8 bg-gray-200 rounded w-16 animate-pulse" />
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : currentCalls.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-32 text-center text-[var(--color-text-secondary)]">
                                    <div className="flex flex-col items-center gap-2">
                                        <Phone className="w-8 h-8 opacity-20" />
                                        <p>No calls recorded yet.</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            currentCalls.map((row) => (
                                <TableRow key={row.call_id} className="hover:bg-gray-50">
                                    <TableCell>
                                        <div className="flex flex-col">
                                            {row.call_type === 'web_call' ? (
                                                <div className="flex items-center gap-2 font-medium text-[var(--color-text-primary)]">
                                                    <Globe className="w-4 h-4 text-purple-500" />
                                                    Web Call
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="flex items-center gap-2 font-medium text-[var(--color-text-primary)]">
                                                        {row.direction === 'inbound' ? (
                                                            <ArrowDownLeft className="w-4 h-4 text-green-500" />
                                                        ) : (
                                                            <ArrowUpRight className="w-4 h-4 text-blue-500" />
                                                        )}
                                                        {row.from_number || 'Unknown'}
                                                    </div>
                                                    <span className="text-xs text-[var(--color-text-secondary)] font-mono ml-6">
                                                        {row.to_number}
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-md">
                                                <User className="w-3.5 h-3.5" />
                                            </span>
                                            <span className="text-sm font-medium text-[var(--color-text-primary)]">
                                                {row.agent_name || row.agent_id}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1.5 text-[var(--color-text-secondary)]">
                                            <Clock className="w-3.5 h-3.5 opacity-70" />
                                            <span className="text-sm font-medium">{formatDuration(row.duration_ms)}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge 
                                            variant={
                                                row.call_status === 'ended' ? 'success' : 
                                                row.call_status === 'error' ? 'error' : 'default'
                                            }
                                        >
                                            {row.call_status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="text-sm text-[var(--color-text-primary)]">
                                                {new Date(row.start_timestamp).toLocaleDateString()}
                                            </span>
                                            <span className="text-xs text-[var(--color-text-secondary)]">
                                                {new Date(row.start_timestamp).toLocaleTimeString()}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Button 
                                            variant="ghost" 
                                            size="sm"
                                            className="h-8 gap-2 text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
                                            onClick={() => setSelectedCall(row)}
                                        >
                                            <Eye className="w-4 h-4" />
                                            View
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>

                {/* Pagination Footer */}
                {totalPages > 1 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 border-t border-[var(--color-border)] bg-[var(--color-background)]/30 gap-4">
                        <div className="text-sm text-[var(--color-text-secondary)]">
                            Showing <span className="font-medium text-[var(--color-text-primary)]">{indexOfFirstItem + 1}</span> to <span className="font-medium text-[var(--color-text-primary)]">{Math.min(indexOfLastItem, calls.length)}</span> of <span className="font-medium text-[var(--color-text-primary)]">{calls.length}</span> results
                        </div>
                        
                        <div className="flex items-center gap-1.5">
                            <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                                className="h-8 w-8 p-0"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </Button>

                            {getPageNumbers().map(pageNum => (
                                <Button
                                    key={pageNum}
                                    variant={pageNum === currentPage ? "primary" : "outline"}
                                    size="sm"
                                    onClick={() => handlePageChange(pageNum)}
                                    className={cn(
                                        "h-8 w-8 p-0 border-0 transition-all",
                                        pageNum === currentPage 
                                            ? "bg-[var(--color-primary)] text-white shadow-md shadow-[var(--color-primary)]/20" 
                                            : "bg-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-primary)]/10 hover:text-[var(--color-primary)]"
                                    )}
                                >
                                    {pageNum}
                                </Button>
                            ))}

                            <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className="h-8 w-8 p-0"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                )}
            </Card>

            {/* Call Details Modal */}
            <Modal 
                isOpen={!!selectedCall} 
                onClose={() => setSelectedCall(null)} 
                title="Call Details"
                className="max-w-6xl"
            >
                {selectedCall && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Left Column: Stats, Analysis, Recording, Technical Details */}
                        <div className="lg:col-span-7 space-y-6">
                            {/* Top Summary Stats */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                                    <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Status</p>
                                    <Badge 
                                        variant={
                                            selectedCall.call_status === 'ended' ? 'success' : 
                                            selectedCall.call_status === 'error' ? 'error' : 'default'
                                        }
                                    >
                                        {selectedCall.call_status}
                                    </Badge>
                                </div>
                                <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                                    <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Duration</p>
                                    <div className="flex items-center gap-1.5">
                                        <Clock className="w-4 h-4 text-gray-400" />
                                        <span className="font-medium text-gray-900">{formatDuration(selectedCall.duration_ms)}</span>
                                    </div>
                                </div>
                                <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                                    <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Cost</p>
                                    <div className="flex items-center gap-1.5">
                                        <DollarSign className="w-4 h-4 text-gray-400" />
                                        <span className="font-medium text-gray-900">{selectedCall.call_cost?.combined_cost ? formatCurrency(selectedCall.call_cost.combined_cost) : 'N/A'}</span>
                                    </div>
                                </div>
                                 <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                                    <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Disconnection</p>
                                    <div className="flex items-center gap-1.5">
                                        <AlertCircle className="w-4 h-4 text-gray-400" />
                                        <span className="font-medium text-gray-900 capitalize">{selectedCall.disconnection_reason?.replace(/_/g, ' ') || 'N/A'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Analysis Section */}
                             <div className="space-y-3">
                                <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                                    <Sparkles className="w-4 h-4 text-[var(--color-primary)]" />
                                    Call Analysis
                                </h4>
                                <div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100 space-y-3">
                                    <div>
                                        <span className="text-xs font-semibold text-blue-700 uppercase tracking-wide">Summary</span>
                                        <p className="mt-1 text-sm text-gray-700 leading-relaxed">
                                            {selectedCall.call_analysis?.call_summary || "No summary available."}
                                        </p>
                                    </div>
                                    <div className="flex gap-6 pt-2 border-t border-blue-100/50">
                                         <div>
                                            <span className="text-xs font-semibold text-blue-700 uppercase tracking-wide block mb-1">Sentiment</span>
                                            <Badge variant="outline" className="bg-white">{selectedCall.call_analysis?.user_sentiment || 'Unknown'}</Badge>
                                        </div>
                                        <div>
                                            <span className="text-xs font-semibold text-blue-700 uppercase tracking-wide block mb-1">Success Evaluation</span>
                                             <Badge variant={selectedCall.call_analysis?.call_successful ? 'success' : 'default'} className="bg-white">
                                                {selectedCall.call_analysis?.call_successful ? 'Successful' : 'Unknown'}
                                            </Badge>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Audio Player */}
                            {selectedCall.recording_url && (
                                 <div className="space-y-3">
                                    <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                                        <Play className="w-4 h-4 text-[var(--color-primary)]" />
                                        Recording
                                    </h4>
                                    <div className="bg-gray-100 p-3 rounded-lg">
                                        <audio controls className="w-full h-8" src={selectedCall.recording_url}>
                                            Your browser does not support the audio element.
                                        </audio>
                                    </div>
                                </div>
                            )}

                             {/* Technical Details */}
                             <div className="space-y-3">
                                 <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                                    <Server className="w-4 h-4 text-[var(--color-primary)]" />
                                    Technical Details
                                </h4>
                                <div className="bg-slate-950 text-slate-300 p-4 rounded-lg font-mono text-xs overflow-x-auto">
                                    <div className="grid grid-cols-3 gap-x-8 gap-y-3">
                                        <div>
                                            <span className="text-slate-500 block mb-0.5">Call ID:</span> <span className="text-white">{selectedCall.call_id}</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-500 block mb-0.5">Agent ID:</span> <span className="text-white">{selectedCall.agent_id}</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-500 block mb-0.5">LLM Model:</span> <span className="text-white">{selectedCall.call_cost?.product_costs?.find(p => p.product.includes('gpt'))?.product || 'N/A'}</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-500 block mb-0.5">Dyn Vars:</span> <span className="text-white">{Object.keys(selectedCall.retell_llm_dynamic_variables || {}).length} variables</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-500 block mb-0.5">E2E Latency (P50):</span> <span className="text-white">{selectedCall.latency?.e2e?.p50}ms</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-500 block mb-0.5">LLM Latency (P50):</span> <span className="text-white">{selectedCall.latency?.llm?.p50}ms</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Transcript */}
                        <div className="lg:col-span-5 h-full flex flex-col">
                            <div className="space-y-3 h-full flex flex-col">
                                <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2 shrink-0">
                                    <FileText className="w-4 h-4 text-[var(--color-primary)]" />
                                    Transcript
                                </h4>
                                <div className="flex-1 overflow-y-auto p-4 bg-white rounded-lg border border-gray-100 text-sm space-y-6 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent min-h-[500px] max-h-[600px] lg:max-h-[calc(100vh-300px)]">
                                    {selectedCall.transcript ? (
                                        selectedCall.transcript.split('\n').map((line, i) => {
                                            if (!line.trim()) return null;
                                            const [speaker, ...textParts] = line.split(':');
                                            const text = textParts.join(':');
                                            const isAgent = speaker?.toLowerCase().includes('agent');
                                            return (
                                                <div key={i} className={cn("flex gap-4 items-start", isAgent ? "flex-row" : "flex-row-reverse")}>
                                                    <div className={cn(
                                                        "w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold mt-0.5 shadow-sm border",
                                                        isAgent ? "bg-blue-100 text-blue-700 border-blue-200" : "bg-gray-100 text-gray-600 border-gray-200"
                                                    )}>
                                                        {isAgent ? 'AI' : 'U'}
                                                    </div>
                                                    <div className={cn(
                                                        "px-5 py-3.5 rounded-2xl max-w-[85%] leading-relaxed shadow-sm text-[15px]",
                                                        isAgent ? "bg-blue-50 text-blue-900 rounded-tl-none border border-blue-100/50" : "bg-white border border-gray-100 text-gray-700 rounded-tr-none"
                                                    )}>
                                                        {text || speaker}
                                                    </div>
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <p className="text-gray-400 italic text-center">No transcript available.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>
        </PageContainer>
    );
};

export default CallLogs;
