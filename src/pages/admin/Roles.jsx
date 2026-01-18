import React, { useEffect, useState } from 'react';
import { rbacApi } from '../../services/rbac.api';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/ui/Table';
import { Card } from '../../components/ui/Card';
import PageContainer from '../../components/layout/PageContainer';
import { Plus } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const Roles = () => {
    const toast = useToast();
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '', description: '' });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const res = await rbacApi.getRoles();
            // Handle { success, data } wrapper
            setRoles((res.data || res) || []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await rbacApi.createRole(formData);
            setIsModalOpen(false);
            setFormData({ name: '', description: '' });
            fetchData();
            toast.success('Role created successfully');
        } catch (error) {
            console.error('Failed to create role', error);
            toast.error('Failed to create role');
        }
    };

    return (
        <PageContainer 
            title="Role Management" 
            subtitle="Define roles for the system"
            action={
                <Button onClick={() => setIsModalOpen(true)}>
                    <Plus className="w-4 h-4" /> Add Role
                </Button>
            }
        >
            <Card className="p-0 overflow-hidden border-[var(--color-border)] shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-[var(--color-background)] hover:bg-[var(--color-background)]">
                            <TableHead className="w-[200px]">Name</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead className="text-right">ID</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={3} className="h-24 text-center">
                                    <div className="flex justify-center">
                                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[var(--color-primary)]"></div>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : roles.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={3} className="h-24 text-center text-gray-500">
                                    No roles found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            roles.map((role) => (
                                <TableRow key={role.id}>
                                    <TableCell className="font-medium text-[var(--color-text-primary)]">
                                        {role.name}
                                    </TableCell>
                                    <TableCell className="text-[var(--color-text-secondary)]">
                                        {role.description || '-'}
                                    </TableCell>
                                    <TableCell className="text-right font-mono text-xs text-[var(--color-text-secondary)]">
                                        {role.id}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </Card>

            <Modal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                title="Create Role"
                size="sm"
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input 
                        label="Role Name" 
                        value={formData.name} 
                        onChange={(e) => setFormData({...formData, name: e.target.value})} 
                        required 
                        placeholder="e.g. Manager"
                    />
                    <Input 
                        label="Description" 
                        value={formData.description} 
                        onChange={(e) => setFormData({...formData, description: e.target.value})} 
                        placeholder="Role description..."
                    />
                    <div className="flex justify-end gap-3 mt-6">
                        <Button variant="secondary" onClick={() => setIsModalOpen(false)} type="button">
                            Cancel
                        </Button>
                        <Button type="submit">
                            Create Role
                        </Button>
                    </div>
                </form>
            </Modal>
        </PageContainer>
    );
};

export default Roles;
