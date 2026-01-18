
import React, { useEffect, useState } from 'react';
import { rbacApi } from '../../services/rbac.api';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import PageContainer from '../../components/layout/PageContainer';
import { Plus } from 'lucide-react';

const Screens = () => {
    const [screens, setScreens] = useState([]);
    const [modules, setModules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '', route: '', moduleId: '' });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [screensRes, modulesRes] = await Promise.all([
                rbacApi.getScreens(),
                rbacApi.getModules()
            ]);
            setScreens(screensRes);
            setModules(modulesRes.map(m => ({ value: m.id, label: m.name })));
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await rbacApi.createScreen(formData);
            setIsModalOpen(false);
            setFormData({ name: '', route: '', moduleId: '' });
            fetchData();
        } catch (error) {
            console.error('Failed to create screen', error);
        }
    };

    const columns = [
        { key: 'name', label: 'Screen Name' },
        { key: 'route', label: 'Route' },
        { key: 'menuModule.name', label: 'Module', render: (row) => row.menuModule?.name || 'N/A' },
    ];

    return (
        <PageContainer title="Screen Management" subtitle="Manage screens and their routes">
            <div className="flex justify-end mb-4">
                <Button icon={Plus} onClick={() => setIsModalOpen(true)}>Add Screen</Button>
            </div>
            
            <Table 
                columns={columns} 
                data={screens} 
                isLoading={loading}
            />

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create Screen">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input 
                        label="Screen Name" 
                        value={formData.name} 
                        onChange={(e) => setFormData({...formData, name: e.target.value})} 
                        required 
                    />
                    <Input 
                        label="Route (e.g. /users)" 
                        value={formData.route} 
                        onChange={(e) => setFormData({...formData, route: e.target.value})} 
                        required 
                    />
                    <Select
                        label="Module"
                        options={modules}
                        value={formData.moduleId}
                        onChange={(e) => setFormData({...formData, moduleId: e.target.value})}
                        required
                    />
                    <div className="flex justify-end gap-2 mt-6">
                        <Button variant="outline" onClick={() => setIsModalOpen(false)} type="button">Cancel</Button>
                        <Button type="submit">Create Screen</Button>
                    </div>
                </form>
            </Modal>
        </PageContainer>
    );
};

export default Screens;
