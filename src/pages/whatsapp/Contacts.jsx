import React, { useState } from 'react';
import { Plus, Search, Filter, Phone, Mail, MapPin, User, MoreHorizontal, Trash2, Edit2 } from 'lucide-react';
import PageContainer from '../../components/layout/PageContainer';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal'; // Assuming generic Modal availability
import { SESSIONS_DATA } from './mockData';

const Contacts = () => {
    const [contacts, setContacts] = useState(SESSIONS_DATA); // Initialize with mock data
    const [searchQuery, setSearchQuery] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newContact, setNewContact] = useState({ name: '', phone: '', email: '', address: '' });

    // Filter contacts based on search query
    const filteredContacts = contacts.filter(contact => {
        const query = searchQuery.toLowerCase();
        return (
            (contact.name?.toLowerCase() || '').includes(query) ||
            (contact.whatsapp?.toLowerCase() || '').includes(query) ||
            (contact.email?.toLowerCase() || '').includes(query)
        );
    });

    const handleAddContact = (e) => {
        e.preventDefault();
        // Create a mock new contact object
        const contactToAdd = {
            id: crypto.randomUUID(),
            name: newContact.name,
            whatsapp: newContact.phone,
            email: newContact.email,
            address: newContact.address, // Added address field though JSON didn't have it explicitly, requested in prompt
            created_at: new Date().toISOString(),
            conversation_count: 0,
            whatsapp_message_count: 0
        };
        
        setContacts([contactToAdd, ...contacts]);
        setIsAddModalOpen(false);
        setNewContact({ name: '', phone: '', email: '', address: '' });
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
                                placeholder="Search contacts..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <Button onClick={() => setIsAddModalOpen(true)} className="gap-2">
                            <Plus className="w-4 h-4" /> Add Contact
                        </Button>
                    </div>

                    {/* Contacts Table */}
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-gray-50/50">
                                    <TableHead>Name</TableHead>
                                    <TableHead>Phone Number</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Joined Date</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredContacts.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-32 text-center text-gray-500">
                                            No contacts found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredContacts.map((contact) => (
                                        <TableRow key={contact.id} className="hover:bg-gray-50 group">
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-medium">
                                                        {(contact.name || contact.whatsapp || 'U')[0].toUpperCase()}
                                                    </div>
                                                    <span className="font-medium text-gray-900">{contact.name || 'Unknown'}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <Phone className="w-3 h-3" />
                                                    {contact.whatsapp}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {contact.email ? (
                                                    <div className="flex items-center gap-2 text-gray-600">
                                                        <Mail className="w-3 h-3" />
                                                        {contact.email}
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-400 text-sm">-</span>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-gray-500">
                                                {new Date(contact.created_at).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-blue-600">
                                                        <Edit2 className="w-4 h-4" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-red-600">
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
                </Card>

                {/* Add Contact Modal */}
                <Modal
                    isOpen={isAddModalOpen}
                    onClose={() => setIsAddModalOpen(false)}
                    title="Add New Contact"
                >
                    <form onSubmit={handleAddContact} className="space-y-4">
                        <Input
                            label="Name"
                            placeholder="John Doe"
                            value={newContact.name}
                            onChange={(e) => setNewContact({...newContact, name: e.target.value})}
                            required
                        />
                        <Input
                            label="Phone Number"
                            placeholder="1234567890"
                            value={newContact.phone}
                            onChange={(e) => setNewContact({...newContact, phone: e.target.value})}
                            required
                        />
                        <Input
                            label="Email"
                            type="email"
                            placeholder="john@example.com"
                            value={newContact.email}
                            onChange={(e) => setNewContact({...newContact, email: e.target.value})}
                        />
                        <Input
                            label="Address"
                            placeholder="123 Main St"
                            value={newContact.address}
                            onChange={(e) => setNewContact({...newContact, address: e.target.value})}
                        />
                        <div className="flex justify-end gap-3 mt-6">
                            <Button type="button" variant="ghost" onClick={() => setIsAddModalOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit">
                                Save Contact
                            </Button>
                        </div>
                    </form>
                </Modal>
            </div>
        </PageContainer>
    );
};

export default Contacts;
