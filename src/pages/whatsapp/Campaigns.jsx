import React, { useState } from 'react';
import { Send, Users, Filter, Search, CheckSquare, Square, MessageSquare } from 'lucide-react';
import PageContainer from '../../components/layout/PageContainer';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import Toast from '../../components/common/Toast';


const Campaigns = () => {
    const [contacts, setContacts] = useState([]);
    const [selectedContactIds, setSelectedContactIds] = useState(new Set());
    const [message, setMessage] = useState('');
    const [campaignName, setCampaignName] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState({ isVisible: false, message: '', type: 'info' });

    const showToast = (type, message) => {
        setToast({ isVisible: true, message, type });
        setTimeout(() => setToast(prev => ({ ...prev, isVisible: false })), 3000);
    };

    // Fetch Contacts (from Dashboard Endpoint as key source)
    React.useEffect(() => {
        const fetchContacts = async () => {
            try {
                const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/whatsapp/conversations`);
                if (!response.ok) throw new Error('Failed to fetch contacts');
                const data = await response.json();
                
                const conversationMap = data.conversations || {};
                const contactList = Object.keys(conversationMap).map(phone => ({
                    id: phone,
                    name: phone, 
                    whatsapp: phone
                }));
                
                setContacts(contactList);
            } catch (err) {
                console.error("Error fetching contacts:", err);
                showToast('error', 'Failed to load contacts');
            } finally {
                setLoading(false);
            }
        };
        fetchContacts();
    }, []);

    const filteredContacts = contacts.filter(contact => 
        (contact.name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) || 
        (contact.whatsapp?.toLowerCase() || '').includes(searchQuery.toLowerCase())
    );

    const toggleContact = (id) => {
        const newSelected = new Set(selectedContactIds);
        if (newSelected.has(id)) {
            newSelected.delete(id);
        } else {
            newSelected.add(id);
        }
        setSelectedContactIds(newSelected);
    };

    const toggleAll = () => {
        if (selectedContactIds.size === filteredContacts.length) {
            setSelectedContactIds(new Set());
        } else {
            const allIds = new Set(filteredContacts.map(c => c.id));
            setSelectedContactIds(allIds);
        }
    };

    const handleSendCampaign = async (e) => {
        e.preventDefault();
        if (selectedContactIds.size === 0 || !message.trim()) return;

        setIsSending(true);
        
        try {
            const payload = {
                numbers: Array.from(selectedContactIds),
                message: message,
                category: "service" // Hardcoded as per requirement
            };

            console.log("Sending Campaign Payload:", payload);

            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/whatsapp/send-bulk`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error('Failed to send campaign');
            }

            const result = await response.json();
            console.log("Campaign Send Result:", result);

            showToast('success', `Campaign sent successfully to ${payload.numbers.length} recipients!`);
            
            // Reset form
            setMessage('');
            setCampaignName('');
            setSelectedContactIds(new Set());

        } catch (error) {
            console.error("Error sending campaign:", error);
            showToast('error', 'Failed to send campaign. Please try again.');
        } finally {
            setIsSending(false);
        }
    };

    return (
        <PageContainer title="Campaigns" subtitle="Send bulk messages to your contacts">
            <Toast 
                isVisible={toast.isVisible}
                message={toast.message}
                type={toast.type}
                onClose={() => setToast(prev => ({ ...prev, isVisible: false }))}
            />
            <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)]">
                {/* Contact Selection Area */}
                <Card className="flex-1 flex flex-col p-0 border-border shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-gray-100 bg-white flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <Users className="w-5 h-5 text-gray-500" />
                            <h3 className="font-semibold text-gray-900">Select Recipients</h3>
                            <Badge variant="secondary" className="ml-2">
                                {selectedContactIds.size} Selected
                            </Badge>
                        </div>
                    </div>
                    
                    {/* Search Bar */}
                    <div className="p-3 border-b border-gray-100 bg-gray-50">
                        <div className="relative">
                            <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
                            <Input 
                                className="w-full pl-9 bg-white" 
                                placeholder="Search contacts..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Table */}
                    <div className="flex-1 overflow-auto">
                        {loading ? (
                            <div className="flex items-center justify-center h-full text-gray-400">Loading contacts...</div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-gray-50 hover:bg-gray-50">
                                        <TableHead className="w-[50px]">
                                            <div 
                                                className="cursor-pointer flex items-center justify-center text-gray-400 hover:text-gray-600"
                                                onClick={toggleAll}
                                            >
                                                {filteredContacts.length > 0 && selectedContactIds.size === filteredContacts.length 
                                                    ? <CheckSquare className="w-5 h-5 text-blue-600" /> 
                                                    : <Square className="w-5 h-5" />
                                                }
                                            </div>
                                        </TableHead>
                                        <TableHead>Name</TableHead>
                                        <TableHead>WhatsApp Number</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredContacts.length > 0 ? filteredContacts.map(contact => (
                                        <TableRow 
                                            key={contact.id} 
                                            className={`cursor-pointer transition-colors ${selectedContactIds.has(contact.id) ? 'bg-blue-50/50 hover:bg-blue-50' : 'hover:bg-gray-50'}`}
                                            onClick={() => toggleContact(contact.id)}
                                        >
                                            <TableCell className="text-center">
                                                <div className="flex items-center justify-center">
                                                    {selectedContactIds.has(contact.id) 
                                                        ? <CheckSquare className="w-5 h-5 text-blue-600" /> 
                                                        : <Square className="w-5 h-5 text-gray-300" />
                                                    }
                                                </div>
                                            </TableCell>
                                            <TableCell className="font-medium text-gray-900">{contact.name || 'Unknown'}</TableCell>
                                            <TableCell className="text-gray-500 font-mono text-xs">{contact.whatsapp}</TableCell>
                                        </TableRow>
                                    )) : (
                                        <TableRow>
                                            <TableCell colSpan={3} className="text-center text-gray-500 py-8">
                                                No contacts found.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        )}
                    </div>
                </Card>

                {/* Campaign Composition Area */}
                <Card className="w-full lg:w-[400px] flex flex-col p-0 border-border shadow-sm bg-white">
                    <div className="p-4 border-b border-gray-100 bg-gray-50">
                        <div className="flex items-center gap-2">
                            <MessageSquare className="w-5 h-5 text-gray-500" />
                            <h3 className="font-semibold text-gray-900">Compose Message</h3>
                        </div>
                    </div>
                    
                    <form onSubmit={handleSendCampaign} className="p-4 flex-1 flex flex-col gap-4">
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-gray-700">Campaign Name</label>
                            <Input 
                                placeholder="e.g. Weekly Newsletter"
                                value={campaignName}
                                onChange={(e) => setCampaignName(e.target.value)}
                            />
                        </div>

                        <div className="space-y-1.5 flex-1 flex flex-col">
                            <label className="text-sm font-medium text-gray-700">Message Content</label>
                            <textarea 
                                className="flex-1 w-full rounded-lg border border-gray-200 p-3 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none resize-none min-h-[200px]"
                                placeholder="Type your broadcast message here..."
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                required
                            />
                            <div className="text-xs text-gray-400 text-right">
                                {message.length} characters
                            </div>
                        </div>

                        <div className="pt-4 border-t border-gray-100">
                            <Button 
                                type="submit" 
                                className="w-full gap-2 bg-[#00a884] hover:bg-[#008f6f]"
                                disabled={selectedContactIds.size === 0 || !message.trim() || isSending}
                            >
                                <Send className="w-4 h-4" />
                                {isSending ? 'Sending...' : `Send to ${selectedContactIds.size} Contacts`}
                            </Button>
                            {selectedContactIds.size === 0 && (
                                <p className="text-xs text-red-500 text-center mt-2">
                                    Please select at least one contact.
                                </p>
                            )}
                        </div>
                    </form>
                </Card>
            </div>
        </PageContainer>
    );
};

export default Campaigns;
