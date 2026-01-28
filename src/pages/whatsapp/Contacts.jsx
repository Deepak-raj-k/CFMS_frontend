import React, { useState, useEffect, useMemo } from 'react';
import { Search, Filter, Phone, Mail, MapPin, Building, MoreHorizontal, Eye, User, FileText, ChevronLeft, ChevronRight } from 'lucide-react';
import PageContainer from '../../components/layout/PageContainer';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { leadsApi } from '../../services/leads.api';

const Contacts = () => {
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    const [selectedContact, setSelectedContact] = useState(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);

    useEffect(() => {
        fetchContacts();
    }, []);

    const fetchContacts = async () => {
        try {
            setLoading(true);
            const response = await leadsApi.getLeads(); 
            if (response && response.data) {
                // Map API response to our internal structure
                // API structure: { id, contactPersonName, phone, email, ... }
                const mappedContacts = response.data.map(item => ({
                    id: item.id,
                    name: item.contactPersonName,
                    phone: item.phone,
                    email: item.email,
                    company: item.companyName,
                    location: item.countryCity,
                    businessType: item.businessType,
                    created_at: item.createdAt,
                    
                    // Keep original item for details view
                    original: item
                }));
                setContacts(mappedContacts);
            }
        } catch (error) {
            console.error("Failed to fetch contacts:", error);
        } finally {
            setLoading(false);
        }
    };

    // Filter contacts based on search query
    const filteredContacts = useMemo(() => {
        return contacts.filter(contact => {
            const query = searchQuery.toLowerCase();
            return (
                (contact.name?.toLowerCase() || '').includes(query) ||
                (contact.phone?.toLowerCase() || '').includes(query) ||
                (contact.email?.toLowerCase() || '').includes(query) ||
                (contact.company?.toLowerCase() || '').includes(query)
            );
        });
    }, [contacts, searchQuery]);

    // Reset pagination when search query changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery]);

    // Pagination Logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentContacts = filteredContacts.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredContacts.length / itemsPerPage);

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



    const handleViewClick = (contact) => {
        setSelectedContact(contact);
        setIsViewModalOpen(true);
    };

    return (
        <PageContainer title="Contacts" subtitle="Manage your WhatsApp contacts">
            <div className="space-y-6">
                <Card className="p-0 overflow-hidden border-border shadow-sm">
                    {/* Actions Toolbar */}
                    <div className="p-4 border-b border-border flex flex-col sm:flex-row gap-4 justify-between items-center bg-white">
                        <div className="relative w-full sm:w-80">
                            <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
                            <Input 
                                className="w-full pl-9 pr-4 py-2"
                                placeholder="Search by name, email, phone..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                    </div>

                    {/* Contacts Table */}
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-gray-50/50">
                                    <TableHead>Name</TableHead>
                                    <TableHead>Company</TableHead>
                                    <TableHead>Phone / Email</TableHead>
                                    <TableHead>Location</TableHead>
                                    <TableHead>Entry Date</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-32 text-center text-gray-500">
                                            Loading contacts...
                                        </TableCell>
                                    </TableRow>
                                ) : filteredContacts.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-32 text-center text-gray-500">
                                            No contacts found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    currentContacts.map((contact) => (
                                        <TableRow key={contact.id} className="hover:bg-gray-50 group">
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-medium shrink-0">
                                                        {(contact.name || 'U')[0].toUpperCase()}
                                                    </div>
                                                    <span className="font-medium text-gray-900">{contact.name || 'Unknown'}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <Building className="w-3 h-3" />
                                                    {contact.company || '-'}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col gap-1">
                                                     {contact.phone && (
                                                        <div className="flex items-center gap-2 text-gray-600 text-sm">
                                                            <Phone className="w-3 h-3" />
                                                            {contact.phone}
                                                        </div>
                                                     )}
                                                     {contact.email && (
                                                        <div className="flex items-center gap-2 text-gray-600 text-xs">
                                                            <Mail className="w-3 h-3" />
                                                            {contact.email}
                                                        </div>
                                                     )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <MapPin className="w-3 h-3" />
                                                    {contact.location || '-'}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-gray-500 text-sm">
                                                {contact.created_at ? new Date(contact.created_at).toLocaleDateString() : '-'}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Button 
                                                        variant="ghost" 
                                                        size="icon" 
                                                        className="h-8 w-8 text-gray-400 hover:text-blue-600" 
                                                        title="View Details"
                                                        onClick={() => handleViewClick(contact)}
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
                    </div>
                    {/* Pagination Footer */}
                    {totalPages > 1 && (
                        <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50/30 gap-4">
                            <div className="text-sm text-gray-500">
                                Showing <span className="font-medium text-gray-900">{indexOfFirstItem + 1}</span> to <span className="font-medium text-gray-900">{Math.min(indexOfLastItem, filteredContacts.length)}</span> of <span className="font-medium text-gray-900">{filteredContacts.length}</span> results
                            </div>
                            
                            <div className="flex items-center gap-1.5">
                                <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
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
                                        onClick={() => setCurrentPage(pageNum)}
                                        className={`h-8 w-8 p-0 border-0 transition-all ${
                                            pageNum === currentPage 
                                                ? "bg-[var(--color-primary)] text-white shadow-md shadow-[var(--color-primary)]/20" 
                                                : "bg-transparent text-gray-500 hover:bg-[var(--color-primary)]/10 hover:text-[var(--color-primary)]"
                                        }`}
                                    >
                                        {pageNum}
                                    </Button>
                                ))}

                                <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                    disabled={currentPage === totalPages}
                                    className="h-8 w-8 p-0"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    )}
                </Card>



                {/* View Details Modal */}
                <Modal
                    isOpen={isViewModalOpen}
                    onClose={() => setIsViewModalOpen(false)}
                    title="Contact Details"
                    className="max-w-7xl"
                >
                    {selectedContact && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                            {/* Left Column: Profile & Core Details */}
                            <div className="lg:col-span-5 space-y-6">
                                {/* Profile Card */}
                                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center text-center">
                                    <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-3xl font-bold mb-4 shadow-inner">
                                        {(selectedContact.name || 'U')[0].toUpperCase()}
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900">{selectedContact.name}</h3>
                                    <Badge className="mt-2" variant="outline">{selectedContact.businessType || 'Contact'}</Badge>
                                </div>

                                {/* Quick Stats / Contact Info */}
                                <div className="space-y-3">
                                    <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                                        <User className="w-4 h-4 text-[var(--color-primary)]" />
                                        Contact Information
                                    </h4>
                                    <div className="bg-gray-50 rounded-lg border border-gray-100 divide-y divide-gray-100">
                                        <div className="p-3 flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center border border-gray-100 shrink-0">
                                                <Phone className="w-4 h-4 text-gray-500" />
                                            </div>
                                            <div className="overflow-hidden">
                                                <p className="text-xs text-gray-500 font-medium">Phone</p>
                                                <p className="text-sm text-gray-900 truncate">{selectedContact.phone || '-'}</p>
                                            </div>
                                        </div>
                                        <div className="p-3 flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center border border-gray-100 shrink-0">
                                                <Mail className="w-4 h-4 text-gray-500" />
                                            </div>
                                            <div className="overflow-hidden">
                                                <p className="text-xs text-gray-500 font-medium">Email</p>
                                                <p className="text-sm text-gray-900 truncate">{selectedContact.email || '-'}</p>
                                            </div>
                                        </div>
                                        <div className="p-3 flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center border border-gray-100 shrink-0">
                                                <Building className="w-4 h-4 text-gray-500" />
                                            </div>
                                            <div className="overflow-hidden">
                                                <p className="text-xs text-gray-500 font-medium">Company</p>
                                                <p className="text-sm text-gray-900 truncate">{selectedContact.company || '-'}</p>
                                            </div>
                                        </div>
                                        <div className="p-3 flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center border border-gray-100 shrink-0">
                                                <MapPin className="w-4 h-4 text-gray-500" />
                                            </div>
                                            <div className="overflow-hidden">
                                                <p className="text-xs text-gray-500 font-medium">Location</p>
                                                <p className="text-sm text-gray-900 truncate">{selectedContact.location || '-'}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column: Additional Details */}
                            <div className="lg:col-span-7 h-full flex flex-col">
                                 <div className="space-y-4 h-full flex flex-col">
                                    <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                                        <FileText className="w-4 h-4 text-[var(--color-primary)]" />
                                        Additional Details
                                    </h4>
                                    
                                    <div className="flex-1 bg-white rounded-xl border border-gray-200 p-6">
                                        {selectedContact.original ? (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                {Object.entries(selectedContact.original).map(([key, value]) => {
                                                    // Filter out keys already shown in the left column or system keys
                                                    if (['id', 'entryId', 'createdAt', 'externalCreatedAt', 'contactPersonName', 'phone', 'email', 'companyName', 'countryCity', 'businessType'].includes(key)) return null;
                                                    if (!value) return null;
                                                    
                                                    // Format key for display
                                                    const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                                                    
                                                    return (
                                                        <div key={key} className="group">
                                                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                                                                {label}
                                                            </label>
                                                            <div className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 leading-relaxed min-h-[46px] flex items-center group-hover:bg-white group-hover:border-blue-200 group-hover:shadow-sm transition-all duration-200">
                                                                {value}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                                
                                                {/* Empty State Check */}
                                                {Object.entries(selectedContact.original).filter(([key, value]) => 
                                                    !['id', 'entryId', 'createdAt', 'externalCreatedAt', 'contactPersonName', 'phone', 'email', 'companyName', 'countryCity', 'businessType'].includes(key) && value
                                                ).length === 0 && (
                                                    <div className="col-span-full p-12 text-center text-gray-400 italic bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
                                                        No additional information available.
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="p-12 text-center text-gray-400 italic bg-gray-50/50 rounded-xl border border-dashed border-gray-200 h-full flex items-center justify-center">
                                                No details available.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </Modal>
            </div>
        </PageContainer>
    );
};

// Helper component for View Modal
const DetailItem = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
        <Icon className="w-5 h-5 text-gray-400 mt-0.5" />
        <div>
            <p className="text-xs font-medium text-gray-500">{label}</p>
            <p className="text-sm text-gray-900 font-medium break-all">{value || '-'}</p>
        </div>
    </div>
);

export default Contacts;
