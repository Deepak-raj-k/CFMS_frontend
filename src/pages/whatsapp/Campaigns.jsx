import React, { useState } from 'react';
import { Send, Users, Filter, Search, CheckSquare, Square, MessageSquare } from 'lucide-react';
import PageContainer from '../../components/layout/PageContainer';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import Toast from '../../components/common/Toast';


import { leadsApi } from '../../services/leads.api';
import { whatsappApi } from '../../services/whatsapp.api';
import { FileText, Image as ImageIcon, Link as LinkIcon, Upload } from 'lucide-react';


const Campaigns = () => {
    const [contacts, setContacts] = useState([]);
    const [selectedContactIds, setSelectedContactIds] = useState(new Set());
    const [templates, setTemplates] = useState([]);
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [loadingTemplates, setLoadingTemplates] = useState(false);
    const [templateSearchQuery, setTemplateSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('message'); // 'message' or 'templates'
    const [message, setMessage] = useState('');
    const [campaignName, setCampaignName] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [loading, setLoading] = useState(true);
    const [headerImage, setHeaderImage] = useState(null); // Local object URL for preview
    const [headerImageId, setHeaderImageId] = useState(null); // Media ID from backend
    const [uploadingImage, setUploadingImage] = useState(false);
    const [toast, setToast] = useState({ isVisible: false, message: '', type: 'info' });

    const showToast = (type, message) => {
        setToast({ isVisible: true, message, type });
        setTimeout(() => setToast(prev => ({ ...prev, isVisible: false })), 3000);
    };

    // Fetch Contacts (from Leads API) & Templates
    React.useEffect(() => {
        const fetchContacts = async () => {
            try {
                const response = await leadsApi.getLeads();
                
                if (response && response.data) {
                    const mappedContacts = response.data
                        .filter(item => item.fields['Phone / WhatsApp Number']) // Only include if phone exists
                        .map(item => ({
                            id: item.entryId, // Use unique entryId for selection
                            name: item.fields['Contact Person Name'] || item.fields['Phone / WhatsApp Number'], 
                            whatsapp: item.fields['Phone / WhatsApp Number']
                        }));
                    setContacts(mappedContacts);
                }
            } catch (err) {
                console.error("Error fetching contacts:", err);
                showToast('error', 'Failed to load contacts');
            } finally {
                setLoading(false);
            }
        };

        const fetchTemplates = async () => {
            try {
                setLoadingTemplates(true);
                const response = await whatsappApi.getTemplates();
                // Ensure we access the templates array from the response structure
                 if (response.data && response.data.templates) {
                    setTemplates(response.data.templates);
                } else if (response.templates) {
                     setTemplates(response.templates);
                }
            } catch (err) {
                console.error("Error fetching templates:", err);
                showToast('error', 'Failed to load templates');
            } finally {
                setLoadingTemplates(false);
            }
        };

        fetchContacts();
        fetchTemplates();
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
        if (e) e.preventDefault();
        
        // Validation
        if (selectedContactIds.size === 0) {
            showToast('error', 'Please select at least one contact.');
            return;
        }

        if (activeTab === 'message' && !message.trim()) {
            showToast('error', 'Please enter a message.');
            return;
        }

        if (activeTab === 'templates' && !selectedTemplate) {
            showToast('error', 'Please select a template.');
            return;
        }

        // If using templates, require confirmation first
        if (activeTab === 'templates' && !isConfirmModalOpen) {
            setIsConfirmModalOpen(true);
            return;
        }

        setIsSending(true);
        setIsConfirmModalOpen(false); // Close modal if open
        
        try {
            // Map selected IDs back to phone numbers
            const selectedNumbers = contacts
                .filter(c => selectedContactIds.has(c.id))
                .map(c => c.whatsapp.replace(/\D/g, ''));

            let payload;

            if (activeTab === 'templates') {
                  const jsonToSend = buildJsonToSendFromTemplate(selectedTemplate);

                // payload = {
                //     numbers: selectedNumbers,
                //     type: 'template',
                //     template: {
                //         name: selectedTemplate.name,
                //         language: { code: selectedTemplate.language }
                //     }
                // };
                  payload = {
    numbers: selectedNumbers,  // backend will loop
    jsonToSend                 // WhatsApp-ready JSON
  };
            } else {
                payload = {
                    numbers: selectedNumbers,
                    message: message,
                    category: "service" // Hardcoded as per requirement
                };
            }

            console.log("Sending Campaign Payload:", payload);
const url =
  activeTab === 'templates'
    ? `${import.meta.env.VITE_API_BASE_URL}/whatsapp/send-bulk-template`
    : `${import.meta.env.VITE_API_BASE_URL}/whatsapp/send-bulk`;
            // const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/whatsapp/send-bulk`, {
            //     method: 'POST',
            //     headers: {
            //         'Content-Type': 'application/json'
            //     },
            //     body: JSON.stringify(payload)
            // });
            const response = await fetch(url, {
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

            showToast('success', `Campaign sent successfully to ${selectedNumbers.length} recipients!`);
            
            // Reset form
            setMessage('');
            setCampaignName('');
            setSelectedContactIds(new Set());
            setSelectedTemplate(null);
            setHeaderImage(null);
            setHeaderImageId(null);

        } catch (error) {
            console.error("Error sending campaign:", error);
            showToast('error', 'Failed to send campaign. Please try again.');
        } finally {
            setIsSending(false);
        }
    };

    const filteredTemplates = templates.filter(t => 
        t.name.toLowerCase().includes(templateSearchQuery.toLowerCase()) || 
        (t.components.find(c => c.type === 'BODY')?.text || '').toLowerCase().includes(templateSearchQuery.toLowerCase())
    );



    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Create local preview URL immediately
        const objectUrl = URL.createObjectURL(file);
        setHeaderImage(objectUrl);

        setUploadingImage(true);
        try {
            const response = await whatsappApi.uploadMedia(file);
            console.log("Upload response:", response);

            // Backend returns { id: "..." } or similar
            if (response.data && response.data.id) {
                setHeaderImageId(response.data.id);
                showToast('success', 'Image uploaded successfully');
            } else if (response.data && response.data.url) {
                 // Fallback if backend still returns URL
                 showToast('success', 'Image uploaded (URL mode)');
            } else {
                 throw new Error("No ID returned");
            }

        } catch (error) {
            console.error('Error uploading image:', error);
            showToast('error', 'Failed to upload image');
            setHeaderImage(null); // Clear preview on failure
        } finally {
            setUploadingImage(false);
        }
    };

    const buildJsonToSendFromTemplate = (template) => {
  const components = [];

  template.components.forEach(comp => {
    // HEADER
    if (comp.type === 'HEADER' && comp.format === 'IMAGE') {
      // Priority 1: Uploaded Image ID
      if (headerImageId) {
          components.push({
              type: "header",
              parameters: [
                  {
                      type: "image",
                      image: { id: headerImageId }
                  }
              ]
          });
      }
      // Priority 2: Existing Example Link (only if NO custom image uploaded)
      else if (comp.example?.header_handle?.[0]) {
         const imageLink = comp.example.header_handle[0];
         components.push({
          type: "header",
          parameters: [
            {
              type: "image",
              image: { link: imageLink }
            }
          ]
        });
      }
    }

    // BODY variables (optional)
    if (comp.type === 'BODY' && comp.example?.body_text?.length) {
      components.push({
        type: "body",
        parameters: comp.example.body_text[0].map(text => ({
          type: "text",
          text
        }))
      });
    }

    // BUTTONS
if (comp.type === 'BUTTONS') {
  comp.buttons.forEach((btn) => {
    // ✅ ONLY dynamic URL buttons need parameters
    if (
      btn.type === 'URL' &&
      typeof btn.url === 'string' &&
      btn.url.includes('{{')
    ) {
      // dynamic URL button → needs parameter
      components.push({
        type: "button",
        sub_type: "url",
        index: "0",
        parameters: [
          {
            type: "text",
            text: "DYNAMIC_VALUE"
          }
        ]
      });
    }
    // ❌ static URL → DO NOTHING
  });
}

  });

  return {
    messaging_product: "whatsapp",
    type: "template",
    template: {
      name: template.name,                 // ✅ from GET API
      language: { code: template.language }, // ✅ from GET API
      components
    }
  };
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
                <Card className="w-full lg:w-[450px] flex flex-col p-0 border-border shadow-sm bg-white">
                    <div className="p-4 border-b border-gray-100 bg-gray-50">
                        <div className="flex items-center gap-4">
                            <button 
                                className={`pb-2 text-sm font-semibold transition-colors ${activeTab === 'message' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'}`}
                                onClick={() => setActiveTab('message')}
                            >
                                Compose Message
                            </button>
                            <button 
                                className={`pb-2 text-sm font-semibold transition-colors ${activeTab === 'templates' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'}`}
                                onClick={() => setActiveTab('templates')}
                            >
                                Templates
                            </button>
                        </div>
                    </div>
                    
                    {activeTab === 'message' ? (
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
                    ) : (
                        <div className="p-4 flex-1 flex flex-col h-full bg-[#e5ddd5]/30">
                            {/* Selected Template Preview Area */}
                            <div className="flex-1 overflow-auto mb-4">
                                {selectedTemplate ? (
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center">
                                            <h4 className="text-sm font-semibold text-gray-700">Selected Template</h4>
                                            <Badge variant="outline">{selectedTemplate.name}</Badge>
                                        </div>
                                        
                                        {/* Image Upload for Header templates */}
                                        {selectedTemplate.components.find(c => c.type === 'HEADER' && c.format === 'IMAGE') && (
                                            <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                                                <label className="text-xs font-medium text-blue-800 mb-2 block">
                                                    Custom Header Image (Optional)
                                                </label>
                                                <div className="flex items-center gap-3">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="relative overflow-hidden bg-white text-blue-600 border-blue-200 hover:bg-blue-50"
                                                        disabled={uploadingImage}
                                                    >
                                                        {uploadingImage ? (
                                                            <span className="flex items-center gap-2">Uploading...</span>
                                                        ) : (
                                                            <span className="flex items-center gap-2">
                                                                <Upload className="w-3 h-3" />
                                                                {headerImage ? 'Change Image' : 'Upload Image'}
                                                            </span>
                                                        )}
                                                        <input 
                                                            type="file" 
                                                            className="absolute inset-0 opacity-0 cursor-pointer" 
                                                            accept="image/*"
                                                            onChange={handleImageUpload}
                                                            disabled={uploadingImage}
                                                        />
                                                    </Button>
                                                    {headerImage && (
                                                        <span className="text-xs text-green-600 flex items-center gap-1">
                                                            <CheckSquare className="w-3 h-3" /> Image set
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        <TemplateCard template={selectedTemplate} customHeaderImage={headerImage} />
                                    </div>
                                ) : (
                                    <div className="h-full flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-gray-200 rounded-lg">
                                        <FileText className="w-12 h-12 text-gray-300 mb-2" />
                                        <p className="text-gray-500 font-medium">No template selected</p>
                                        <p className="text-xs text-gray-400 mt-1">Choose a template to start your campaign</p>
                                    </div>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="space-y-3 pt-4 border-t border-gray-100">
                                <Button 
                                    className="w-full bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                                    onClick={() => setIsTemplateModalOpen(true)}
                                >
                                    {selectedTemplate ? 'Change Template' : 'Choose Template'}
                                </Button>

                                <Button 
                                    className="w-full gap-2 bg-[#00a884] hover:bg-[#008f6f]"
                                    disabled={selectedContactIds.size === 0 || !selectedTemplate || isSending}
                                    onClick={handleSendCampaign}
                                >
                                    <Send className="w-4 h-4" />
                                    {isSending ? 'Sending...' : 'Review & Send'}
                                </Button>
                                {selectedContactIds.size === 0 && (
                                    <p className="text-xs text-red-500 text-center">
                                        Please select at least one contact.
                                    </p>
                                )}
                            </div>
                        </div>
                    )}
                </Card>

                {/* Template Selection Modal */}
                <Modal
                    isOpen={isTemplateModalOpen}
                    onClose={() => setIsTemplateModalOpen(false)}
                    title="Select a Template"
                    className="max-w-6xl h-[80vh] flex flex-col"
                >
                    <div className="flex flex-col h-full">
                        {/* Search */}
                        <div className="mb-4 relative">
                            <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                            <Input 
                                className="pl-9"
                                placeholder="Search templates..."
                                value={templateSearchQuery}
                                onChange={(e) => setTemplateSearchQuery(e.target.value)}
                            />
                        </div>

                        {/* Grid */}
                        <div className="flex-1 overflow-y-auto min-h-0 p-1">
                            {loadingTemplates ? (
                                <div className="text-center py-12 text-gray-500">Loading templates...</div>
                            ) : filteredTemplates.length === 0 ? (
                                <div className="text-center py-12 text-gray-500">No templates found matching your search.</div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {filteredTemplates.map((template, idx) => (
                                        <div 
                                            key={idx} 
                                            className={`cursor-pointer transition-all border rounded-xl hover:shadow-md ${selectedTemplate?.name === template.name ? 'ring-2 ring-blue-500 border-transparent' : 'border-gray-200'}`}
                                            onClick={() => {
                                                setSelectedTemplate(template);
                                                setIsTemplateModalOpen(false);
                                                setHeaderImage(null); // Reset image when changing template
                                                setHeaderImageId(null);
                                            }}
                                        >
                                            <div className="bg-gray-50 p-2 border-b border-gray-100 flex justify-between items-center">
                                                <span className="font-medium text-sm text-gray-700 truncate px-2">{template.name}</span>
                                                <Badge variant="secondary" className="text-[10px]">{template.category}</Badge>
                                            </div>
                                            <div className="p-2">
                                                <TemplateCard template={template} compact />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </Modal>

                {/* Confirmation Modal */}
                <Modal
                    isOpen={isConfirmModalOpen}
                    onClose={() => setIsConfirmModalOpen(false)}
                    title="Confirm Campaign"
                    className="max-w-md"
                >
                    <div className="space-y-6">
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-amber-800 text-sm">
                            You are about to send a WhatsApp campaign. Please verify the details below.
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                <span className="text-gray-600">Recipients</span>
                                <Badge>{selectedContactIds.size} Contacts</Badge>
                            </div>
                            
                            <div>
                                <span className="text-gray-600 block mb-2">Selected Template</span>
                                {selectedTemplate && (
                                    <div className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                                        <div className="font-medium text-gray-900 mb-1">{selectedTemplate.name}</div>
                                        <div className="text-sm text-gray-500 line-clamp-2">
                                            {selectedTemplate.components.find(c => c.type === 'BODY')?.text}
                                        </div>
                                    </div>
                                )}
                            </div>
                            
                            {/* Show image preview in confirmation if custom image used */}
                            {headerImage && (
                                <div className="flex items-center gap-3 text-sm text-blue-600 bg-blue-50 p-2 rounded border border-blue-100">
                                    <ImageIcon className="w-4 h-4" />
                                    <span>Sending with custom header image {headerImageId ? '(ID Set)' : ''}</span>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-3 justify-end pt-4">
                            <Button variant="ghost" onClick={() => setIsConfirmModalOpen(false)}>
                                Cancel
                            </Button>
                            <Button 
                                className="bg-[#00a884] hover:bg-[#008f6f]"
                                onClick={() => handleSendCampaign(null)}
                                disabled={isSending}
                            >
                                {isSending ? 'Sending...' : 'Confirm & Send'}
                            </Button>
                        </div>
                    </div>
                </Modal>
            </div>
        </PageContainer>
    );
};

// Helper Component for Template Preview
const TemplateCard = ({ template, compact = false, customHeaderImage = null }) => (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mx-auto w-full ${compact ? 'text-xs' : 'max-w-sm'}`}>
        {/* Header */}
        {template.components.find(c => c.type === 'HEADER') && (
            <div className="border-b border-gray-100">
                {template.components.find(c => c.type === 'HEADER').format === 'IMAGE' ? (
                    <div className={`relative bg-gray-100 ${compact ? 'h-32' : 'h-48'}`}>
                        <img 
                            src={customHeaderImage || template.components.find(c => c.type === 'HEADER').example?.header_handle?.[0] || 'https://via.placeholder.com/400x200?text=Header+Image'} 
                            alt="Header" 
                            className="w-full h-full object-cover"
                        />
                    </div>
                ) : (
                    <div className={`font-bold text-gray-800 ${compact ? 'p-2' : 'p-4 pb-2'}`}>
                        {template.components.find(c => c.type === 'HEADER').text}
                    </div>
                )}
            </div>
        )}

        {/* Body */}
        <div className={`text-gray-800 whitespace-pre-wrap ${compact ? 'p-2 line-clamp-4' : 'p-4 text-sm'}`}>
            {template.components.find(c => c.type === 'BODY')?.text}
        </div>

        {/* Footer */}
        {template.components.find(c => c.type === 'FOOTER') && (
            <div className={`text-gray-500 ${compact ? 'px-2 pb-2 text-[10px]' : 'px-4 pb-3 text-xs'}`}>
                {template.components.find(c => c.type === 'FOOTER').text}
            </div>
        )}

        {/* Buttons */}
        {template.components.find(c => c.type === 'BUTTONS') && (
            <div className="border-t border-gray-100 divide-y divide-gray-100">
                {template.components.find(c => c.type === 'BUTTONS').buttons.map((btn, btnIdx) => (
                    <div key={btnIdx} className={`text-center text-blue-500 font-medium hover:bg-gray-50 cursor-pointer flex items-center justify-center gap-2 ${compact ? 'p-2 text-xs' : 'p-3 text-sm'}`}>
                        {btn.type === 'URL' && <LinkIcon className="w-3 h-3" />}
                        {btn.text}
                    </div>
                ))}
            </div>
        )}
    </div>
);

export default Campaigns;
