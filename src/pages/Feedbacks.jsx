import React, { useEffect, useState } from 'react';
import { feedbackApi } from '../services/feedback.api';
import Table from '../components/common/Table';
import PageContainer from '../components/layout/PageContainer';
import Modal from '../components/common/Modal';
import Button from '../components/common/Button';
import { Eye, Trash2, MoreVertical } from 'lucide-react';
import { Dropdown, DropdownItem } from '../components/ui/Dropdown';
import { useAuth } from '../context/AuthContext';

const Feedbacks = () => {
    const { user } = useAuth();
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // ACTION STATES
    const [selectedFeedback, setSelectedFeedback] = useState(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    // PAGINATION STATE
    const [showAll, setShowAll] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 6;

    useEffect(() => {
        fetchFeedbacks();
    }, []);

    const fetchFeedbacks = async () => {
        try {
            setLoading(true);
            const data = await feedbackApi.getAllFeedbacks();
            if (Array.isArray(data)) {
                setFeedbacks(data);
            } else if (data?.data && Array.isArray(data.data)) {
                 setFeedbacks(data.data);
            } else {
                 setFeedbacks([]);
            }
        } catch (error) {
            console.error("Failed to fetch feedbacks:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleView = (item) => {
        setSelectedFeedback(item);
        setIsViewModalOpen(true);
    };

    const handleDeleteClick = (item) => {
        setSelectedFeedback(item);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!selectedFeedback) return;
        try {
            await feedbackApi.deleteFeedback(selectedFeedback.id);
            // Optimistic update
            setFeedbacks(prev => prev.filter(f => f.id !== selectedFeedback.id));
            if (paginatedFeedbacks.length === 1 && currentPage > 1) {
                setCurrentPage(prev => prev - 1);
            }
            setIsDeleteModalOpen(false);
            setSelectedFeedback(null);
        } catch (error) {
            console.error("Failed to delete feedback:", error);
        }
    };

    // Calculate Pagination
    const totalItems = feedbacks.length;
    
    const paginatedFeedbacks = showAll 
        ? feedbacks 
        : feedbacks.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    const paginationConfig = showAll ? null : {
        currentPage,
        itemsPerPage: ITEMS_PER_PAGE,
        totalItems,
        totalPages: Math.ceil(totalItems / ITEMS_PER_PAGE),
        onPageChange: setCurrentPage
    };

    const columns = [
        { header: 'First Name', accessor: 'firstName' },
        { header: 'Last Name', accessor: 'lastName' },
        { header: 'Phone Number', accessor: 'phoneNumber' },
        { header: 'Email', accessor: 'email' },
        { header: 'Preferred Time', accessor: 'preferredTime' },
        { 
            header: 'Message', 
            accessor: 'message', 
            cellClassName: 'whitespace-normal max-w-xs min-w-[200px]',
            render: (row) => (
                <div title={row.message} className="line-clamp-2">
                    {row.message}
                </div>
            )
        },
        {
            header: 'Actions',
            accessor: 'actions',
            render: (row) => (
                <div className="flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
                    <Dropdown
                        trigger={
                            <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors">
                                <MoreVertical size={18} />
                            </button>
                        }
                    >
                        <DropdownItem onClick={() => handleView(row)}>
                            <div className="flex items-center gap-2">
                                <Eye size={16} />
                                <span>View Details</span>
                            </div>
                        </DropdownItem>
                        {user?.role?.name === 'Admin' && (
                            <DropdownItem onClick={() => handleDeleteClick(row)} variant="danger">
                                <div className="flex items-center gap-2">
                                    <Trash2 size={16} />
                                    <span>Delete Feedback</span>
                                </div>
                            </DropdownItem>
                        )}
                    </Dropdown>
                </div>
            )
        }
    ];

    const DetailRow = ({ label, value }) => (
        <div className="flex border-b border-gray-100 last:border-0 py-3">
            <div className="w-1/3 font-medium text-gray-500">{label}</div>
            <div className="w-2/3 text-gray-900 break-words">{value || '-'}</div>
        </div>
    );

    return (
        <PageContainer title="Feedbacks" subtitle="View user feedbacks and inquiries">
            <div className="flex justify-end mb-4">
                <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">Rows per page:</span>
                    <select 
                        className="bg-white border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-700 shadow-sm"
                        value={showAll ? 'all' : '5'}
                        onChange={(e) => {
                            setShowAll(e.target.value === 'all');
                            setCurrentPage(1);
                        }}
                    >
                        <option value="6">6</option>
                        <option value="all">All</option>
                    </select>
                </div>
            </div>

            <div className="h-[calc(100vh-220px)] overflow-hidden flex flex-col">
                <Table 
                    columns={columns} 
                    data={paginatedFeedbacks} 
                    isLoading={loading}
                    emptyMessage="No feedbacks received yet."
                    pagination={paginationConfig}
                />
            </div>

            {/* View Modal */}
            <Modal
                isOpen={isViewModalOpen}
                onClose={() => setIsViewModalOpen(false)}
                title="Feedback Details"
            >
                {selectedFeedback && (
                    <div className="flex flex-col">
                        <DetailRow label="First Name" value={selectedFeedback.firstName} />
                        <DetailRow label="Last Name" value={selectedFeedback.lastName} />
                        <DetailRow label="Phone Number" value={selectedFeedback.phoneNumber} />
                        <DetailRow label="Email" value={selectedFeedback.email} />
                        <DetailRow label="Preferred Time" value={selectedFeedback.preferredTime} />
                        <DetailRow label="Message" value={selectedFeedback.message} />
                        <DetailRow label="Created At" value={new Date(selectedFeedback.createdAt).toLocaleString()} />
                    </div>
                )}
                <div className="flex justify-end mt-6">
                    <Button onClick={() => setIsViewModalOpen(false)}>Close</Button>
                </div>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                title="Confirm Delete"
            >
                <div className="py-4">
                    <p className="text-gray-600">
                        Are you sure you want to delete the feedback from <span className="font-semibold text-gray-900">{selectedFeedback?.firstName} {selectedFeedback?.lastName}</span>?
                        This action cannot be undone.
                    </p>
                </div>
                <div className="flex justify-end gap-3 mt-4">
                    <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>Cancel</Button>
                    <Button 
                        onClick={confirmDelete}
                        className="bg-red-600 hover:bg-red-700 text-white border-red-600"
                    >
                        Delete
                    </Button>
                </div>
            </Modal>
        </PageContainer>
    );
};

export default Feedbacks;
