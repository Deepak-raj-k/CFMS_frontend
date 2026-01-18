import React, { useState } from 'react';
import PageContainer from '../components/layout/PageContainer';
import { Card } from '../components/ui/Card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/Table';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import { Plus, Phone } from 'lucide-react';

const PhoneNumbers = () => {
    // Placeholder data
    const [phoneNumbers] = useState([
        { id: 1, number: '+1 (555) 123-4567', provider: 'Twilio', type: 'Local', status: 'Active', capabilities: ['Voice', 'SMS'], created: '2024-01-15' },
        { id: 2, number: '+1 (555) 987-6543', provider: 'Twilio', type: 'Toll-Free', status: 'Active', capabilities: ['Voice'], created: '2024-01-10' },
        { id: 3, number: '+44 20 7123 4567', provider: 'Vonage', type: 'International', status: 'Inactive', capabilities: ['Voice'], created: '2023-12-05' },
    ]);

    const [isAddNumberModalOpen, setIsAddNumberModalOpen] = useState(false);

    return (
        <PageContainer 
            title="Phone Numbers" 
            subtitle="Manage your purchased phone numbers and configurations"
            actions={
                <Button icon={Plus} onClick={() => setIsAddNumberModalOpen(true)}>
                    Add Number
                </Button>
            }
        >
            <Card className="p-0 overflow-hidden border-[var(--color-border)] shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Number</TableHead>
                            <TableHead>Provider</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Capabilities</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Purchased Date</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {phoneNumbers.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="h-32 text-center text-gray-500">
                                    <div className="flex flex-col items-center justify-center gap-2">
                                        <Phone className="w-8 h-8 text-gray-300" />
                                        <p>No phone numbers found.</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            phoneNumbers.map((phone) => (
                                <TableRow key={phone.id}>
                                    <TableCell className="font-medium font-mono text-gray-700">
                                        {phone.number}
                                    </TableCell>
                                    <TableCell>{phone.provider}</TableCell>
                                    <TableCell>{phone.type}</TableCell>
                                    <TableCell>
                                        <div className="flex gap-1">
                                            {phone.capabilities.map(cap => (
                                                <span key={cap} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs font-medium">
                                                    {cap}
                                                </span>
                                            ))}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                         <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                            phone.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                        }`}>
                                            {phone.status}
                                        </span>
                                    </TableCell>
                                    <TableCell>{new Date(phone.created).toLocaleDateString()}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm">Configure</Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </Card>

            <Modal
                isOpen={isAddNumberModalOpen}
                onClose={() => setIsAddNumberModalOpen(false)}
                title="Add Number"
                footer={
                    <div className="flex justify-end gap-3 w-full">
                        <Button variant="ghost" onClick={() => setIsAddNumberModalOpen(false)}>Cancel</Button>
                        <Button onClick={() => setIsAddNumberModalOpen(false)}>Save</Button>
                    </div>
                }
            >
                <div className="space-y-4">
                    <Input 
                        label="Phone Number" 
                        placeholder="Enter phone number"
                    />
                    <Input 
                        label="Termination URI" 
                        placeholder="Enter termination URI (NOT Retell SIP server uri)"
                    />
                    <Input 
                        label="SIP Trunk User Name (Optional)" 
                        placeholder="Enter username"
                        defaultValue="groplus-global"
                    />
                    <Input 
                        label="SIP Trunk Password (Optional)" 
                        placeholder="Enter password"
                        type="password"
                    />
                    <Input 
                        label="Nickname (Optional)" 
                        placeholder="Enter Nickname"
                    />
                    <Select 
                        label="Outbound Transport"
                        options={[
                            { label: 'Outbound Transport: TCP', value: 'TCP' },
                            { label: 'Outbound Transport: UDP', value: 'UDP' },
                            { label: 'Outbound Transport: TLS', value: 'TLS' }
                        ]}
                        defaultValue="TCP"
                        placeholder="Select transport"
                    />
                </div>
            </Modal>
        </PageContainer>
    );
};

export default PhoneNumbers;
