
import React, { useEffect, useState } from 'react';
import { rbacApi } from '../../services/rbac.api';
import { authApi } from '../../services/auth.api';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Card } from '../../components/ui/Card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/ui/Table';
import PageContainer from '../../components/layout/PageContainer';
import { Plus, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const Users = () => {
    const toast = useToast();
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '', email: '', password: '', roleId: '' });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [usersRes, rolesRes] = await Promise.all([
                rbacApi.getUsers(),
                rbacApi.getRoles()
            ]);
            // Safely handle API responses
            const getResData = (res) => res.data || res;
            
            const usersData = getResData(usersRes);
            const rolesData = getResData(rolesRes);

            setUsers(Array.isArray(usersData) ? usersData : []);
            setRoles(Array.isArray(rolesData) ? rolesData.map(r => ({ value: r.id, label: r.name })) : []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await authApi.createUser(formData);
            setIsModalOpen(false);
            setFormData({ name: '', email: '', password: '', roleId: '' });
            fetchData();
            toast.success('User created successfully');
        } catch (error) {
            console.error('Failed to create user', error);
            toast.error('Failed to create user');
        }
    };

    return (
        <PageContainer 
            title="User Management" 
            subtitle="Manage system users and their roles"
            action={
                <Button onClick={() => setIsModalOpen(true)} className="gap-2">
                    <Plus className="w-4 h-4" /> Add User
                </Button>
            }
        >
            <Card className="p-0 overflow-hidden border-[var(--color-border)] shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-[var(--color-background)] hover:bg-[var(--color-background)]">
                            <TableHead className="w-[300px]">Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Role</TableHead>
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
                        ) : users.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={3} className="h-24 text-center text-[var(--color-text-secondary)]">
                                    No users found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            users.map((row) => {
                                const role = roles.find(r => r.value === row.roleId);
                                return (
                                    <TableRow key={row.id} className="hover:bg-gray-50">
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                                                    <User className="w-4 h-4" />
                                                </div>
                                                <span className="font-medium text-[var(--color-text-primary)]">
                                                    {row.username || row.name}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-[var(--color-text-secondary)]">
                                            {row.email}
                                        </TableCell>
                                        <TableCell>
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                                {role ? role.label : 'N/A'}
                                            </span>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </Card>

            <Modal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                title="Create User"
                size="md"
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input 
                        label="Name" 
                        value={formData.name} 
                        onChange={(e) => setFormData({...formData, name: e.target.value})} 
                        required 
                        placeholder="John Doe"
                    />
                    <Input 
                        label="Email" 
                        type="email"
                        value={formData.email} 
                        onChange={(e) => setFormData({...formData, email: e.target.value})} 
                        required 
                        placeholder="john@example.com"
                    />
                    <Input 
                        label="Password" 
                        type="password"
                        value={formData.password} 
                        onChange={(e) => setFormData({...formData, password: e.target.value})} 
                        required 
                        placeholder="••••••••"
                    />
                    <Select
                        label="Role"
                        options={roles}
                        value={formData.roleId}
                        onChange={(e) => setFormData({...formData, roleId: e.target.value})}
                        required
                        placeholder="Select a role"
                    />
                    <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-[var(--color-border)]">
                        <Button variant="ghost" onClick={() => setIsModalOpen(false)} type="button">Cancel</Button>
                        <Button type="submit">Create User</Button>
                    </div>
                </form>
            </Modal>
        </PageContainer>
    );
};

export default Users;
