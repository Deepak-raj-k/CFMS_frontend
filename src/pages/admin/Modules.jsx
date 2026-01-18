
import React, { useEffect, useState } from 'react';
import { rbacApi } from '../../services/rbac.api';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import PageContainer from '../../components/layout/PageContainer';
import { Plus } from 'lucide-react';

const Modules = () => {
    const [modules, setModules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '' });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const res = await rbacApi.getModules();
            setModules(res);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await rbacApi.createModule(formData);
            setIsModalOpen(false);
            setFormData({ name: '' });
            fetchData();
        } catch (error) {
            console.error('Failed to create module', error);
        }
    };

    const columns = [
        { key: 'name', label: 'Name' },
        { key: 'id', label: 'ID' },
    ];

    return (
        <PageContainer title="Module Management" subtitle="Manage system modules">
            <div className="flex justify-end mb-4">
                <Button icon={Plus} onClick={() => setIsModalOpen(true)}>Add Module</Button>
            </div>
            
            <Table 
                columns={columns} 
                data={modules} 
                isLoading={loading}
            />

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create Module">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input 
                        label="Module Name" 
                        value={formData.name} 
                        onChange={(e) => setFormData({...formData, name: e.target.value})} 
                        required 
                    />
                    <div className="flex justify-end gap-2 mt-6">
                        <Button variant="outline" onClick={() => setIsModalOpen(false)} type="button">Cancel</Button>
                        <Button type="submit">Create Module</Button>
                    </div>
                </form>
            </Modal>
        </PageContainer>
    );
};

export default Modules;
