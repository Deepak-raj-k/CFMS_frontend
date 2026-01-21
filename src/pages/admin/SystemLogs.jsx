import React, { useEffect, useState } from 'react';
import PageContainer from '../../components/layout/PageContainer';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/ui/Table';
import { logsApi } from '../../services/logs.api';
import { useAuth } from '../../context/AuthContext';
import { FileClock, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../utils/cn';

const SystemLogs = () => {
    const { user } = useAuth();
    const [logs, setLogs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    useEffect(() => {
        if (user) {
            fetchLogs();
        }
    }, [user]);

    const fetchLogs = async () => {
        const userId = user?.id || user?.userId || user?._id;

        if (!userId) {
            setIsLoading(false);
            return;
        }
        
        setIsLoading(true);
        try {
            const response = await logsApi.getAuditLogs(userId);
            // Handle various response structures
            const data = Array.isArray(response) ? response : (response.data || []);
            // Sort by createdAt descending (newest first)
            const sortedData = [...data].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setLogs(sortedData);
            setCurrentPage(1); // Reset to first page on refresh
        } catch (error) {
            console.error("Failed to fetch logs", error);
        } finally {
            setIsLoading(false);
        }
    };

    // Client-side Pagination Logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentLogs = logs.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(logs.length / itemsPerPage);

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
            title="Audit Logs"
            subtitle="Audit trail of system activities and user actions"
            action={
                <Button 
                    variant="outline"
                    onClick={fetchLogs}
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
                            <TableHead>Timestamp</TableHead>
                            <TableHead>Action</TableHead>
                            <TableHead>Module</TableHead>
                            <TableHead>Details</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            Array(5).fill(0).map((_, index) => (
                                <TableRow key={index}>
                                    <TableCell>
                                        <div className="flex flex-col gap-1">
                                            <div className="h-4 bg-gray-200 rounded w-24 animate-pulse" />
                                            <div className="h-3 bg-gray-100 rounded w-16 animate-pulse" />
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 bg-gray-200 rounded animate-pulse" />
                                            <div className="h-4 bg-gray-200 rounded w-20 animate-pulse" />
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="h-6 bg-gray-200 rounded-lg w-16 animate-pulse" />
                                    </TableCell>
                                    <TableCell>
                                        <div className="h-4 bg-gray-200 rounded w-48 animate-pulse" />
                                    </TableCell>
                                    <TableCell>
                                        <div className="h-5 bg-gray-200 rounded w-16 animate-pulse" />
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : currentLogs.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-32 text-center text-[var(--color-text-secondary)]">
                                    <div className="flex flex-col items-center gap-2">
                                        <FileClock className="w-8 h-8 opacity-20" />
                                        <p>No system logs found.</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            currentLogs.map((row, index) => (
                                <TableRow key={index} className="hover:bg-gray-50">
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="font-medium text-[var(--color-text-primary)]">{new Date(row.createdAt || Date.now()).toLocaleDateString()}</span>
                                            <span className="text-xs text-[var(--color-text-secondary)]">{new Date(row.createdAt || Date.now()).toLocaleTimeString()}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <span className="p-1.5 bg-gray-100 rounded-md text-gray-500">
                                                <FileClock className="w-3.5 h-3.5" />
                                            </span>
                                            <span className="font-semibold text-[var(--color-text-primary)]">{row.action || 'Unknown Action'}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className="text-sm text-[var(--color-text-secondary)] font-medium px-2 py-1 bg-gray-50 rounded-lg border border-gray-100">
                                            {row.module || 'System'}
                                        </span>
                                    </TableCell>
                                    <TableCell className="max-w-md">
                                        <p className="text-sm text-[var(--color-text-secondary)] truncate" title={row.details || row.description}>
                                            {row.details || row.description || 'No details provided'}
                                        </p>
                                    </TableCell>
                                    <TableCell>
                                        {(() => {
                                            const status = row.status || 'Info';
                                            let variant = 'default';
                                            if (status.toLowerCase().includes('success')) variant = 'success';
                                            else if (status.toLowerCase().includes('fail') || status.toLowerCase().includes('error')) variant = 'error';
                                            else if (status.toLowerCase().includes('warn')) variant = 'warning';
                                            return <Badge variant={variant}>{status}</Badge>;
                                        })()}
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
                            Showing <span className="font-medium text-[var(--color-text-primary)]">{indexOfFirstItem + 1}</span> to <span className="font-medium text-[var(--color-text-primary)]">{Math.min(indexOfLastItem, logs.length)}</span> of <span className="font-medium text-[var(--color-text-primary)]">{logs.length}</span> results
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
        </PageContainer>
    );
};

export default SystemLogs;
