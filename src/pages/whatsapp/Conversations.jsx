import React, { useState, useEffect, useRef } from 'react';
import { Search, Send, Phone, MoreVertical, Paperclip, Smile, ArrowLeft } from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader'; // Direct import
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { leadsApi } from '../../services/leads.api';


const Conversations = () => {
    const [selectedSessionId, setSelectedSessionId] = useState(null);
    const [sessions, setSessions] = useState([]);
    const [messageInput, setMessageInput] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [contactsMap, setContactsMap] = useState({});
    const messagesEndRef = useRef(null);

    const selectedSession = sessions.find(s => s.id === selectedSessionId);

    // Scroll to bottom of chat
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [selectedSession?.conversation]);

    // 1. Fetch Contacts to build Phone -> Name Map
    useEffect(() => {
        const fetchContacts = async () => {
            try {
                const response = await leadsApi.getLeads();
                if (response && response.data) {
                    const map = {};
                    response.data.forEach(item => {
                        const phone = item.fields['Phone / WhatsApp Number'];
                        const name = item.fields['Contact Person Name'];
                        if (phone) {
                            // Normalize phone: remove non-digits
                            const cleanPhone = phone.replace(/\D/g, '');
                            // Store mapping for both clean (if possible) and raw
                            map[cleanPhone] = name; 
                            map[phone] = name;
                        }
                    });
                    setContactsMap(map);
                }
            } catch (err) {
                console.error("Error fetching contacts for mapping:", err);
            }
        };
        fetchContacts();
    }, []);

    // 2. Fetch Conversations List and Merge with Contact Names
    useEffect(() => {
        const fetchConversations = async () => {
            try {
                const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/whatsapp/conversations`);
                if (!response.ok) throw new Error('Failed to fetch conversations list');
                
                const data = await response.json();
                const conversationMap = data.conversations || {};
                
                const sessionList = Object.keys(conversationMap).map(phone => {
                     // Try to find name in contactsMap
                     // Phone from API might be "919876543210" or "9876543210"
                     // We try to match with checks
                     const cleanPhone = phone.replace(/\D/g, '');
                     // simple lookup
                     const contactName = contactsMap[cleanPhone] || contactsMap[phone] || phone;

                    return {
                        id: phone,
                        name: contactName, 
                        whatsapp: phone,
                        updated_at: new Date().toISOString(),
                        conversation: [] 
                    };
                });

                // setSessions(sessionList); // OLD: Overwrites everything
                
                // NEW: Merge with existing state to preserve loaded conversations
                setSessions(prevSessions => {
                    // Create quick lookup for existing conversations
                    const existingData = new Map();
                    if (prevSessions?.length) {
                        prevSessions.forEach(s => {
                            if (s.conversation?.length > 0) {
                                existingData.set(s.id, s.conversation);
                            }
                        });
                    }

                    return sessionList.map(newItem => ({
                        ...newItem,
                        // Preserve existing conversation messages if we have them, otherwise use the empty array
                        conversation: existingData.has(newItem.id) ? existingData.get(newItem.id) : newItem.conversation
                    }));
                });

            } catch (err) {
                console.error("Error loading conversations:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        // If contactsMap is populated (or empty initially), run fetch. 
        // We technically want to re-run this if contactsMap updates to refresh names,
        // OR we can separate the name merging logic. 
        // For simplicity, we'll let this effect depend on contactsMap so it updates names once contacts load.
        fetchConversations();
    }, [contactsMap]); // Re-run when contacts are loaded to update names

    // Fetch Conversation Details when Selected
    useEffect(() => {
        if (!selectedSessionId) return;

        const fetchConversationDetails = async () => {
            try {
                const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/whatsapp/conversation/${selectedSessionId}`);
                if (!response.ok) throw new Error('Failed to fetch conversation details');
                
                const data = await response.json();
                
                // Expecting data to have a 'messages' array based on the dashboard structure, 
                // or if it returns the full object structure like { messages: [...] }
                // Adjusting based on user request "dashboard use this... for conversation too use..."
                // Assuming the structure returned by detail endpoint has a 'messages' key.
                
                const messages = data.messages || [];

                setSessions(prev => prev.map(session => {
                    if (session.id === selectedSessionId) {
                        return {
                            ...session,
                            conversation: messages.map(msg => ({
                                text: msg.message,
                                direction: msg.direction,
                                timestamp: msg.created_at,
                                ...msg // keep other props
                            })),
                            // Update total cost or other metadata if present in data
                        };
                    }
                    return session;
                }));

            } catch (err) {
                console.error("Error loading conversation details:", err);
            }
        };

        fetchConversationDetails();
    }, [selectedSessionId]);

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!messageInput.trim() || !selectedSessionId) return;

        // Log API payload as requested
        const payload = {
            sessionId: selectedSessionId,
            text: messageInput,
            timestamp: new Date().toISOString(),
            direction: 'out'
        };
        console.log("Sending Message Payload:", payload);

        // Update local state to show message
        const newMsg = {
            text: messageInput,
            direction: 'out',
            timestamp: new Date().toISOString()
        };

        const updatedSessions = sessions.map(session => {
            if (session.id === selectedSessionId) {
                return {
                    ...session,
                    conversation: [...(session.conversation || []), newMsg],
                    updated_at: new Date().toISOString() // Bump to top logic usually uses this
                };
            }
            return session;
        });

        setSessions(updatedSessions);
        setMessageInput('');
    };

    const filteredSessions = sessions.filter(session => 
        (session.name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) || 
        (session.whatsapp?.toLowerCase() || '').includes(searchQuery.toLowerCase())
    );

    if (loading && sessions.length === 0) {
        return (
            <div className="h-[calc(100vh-64px)] flex items-center justify-center bg-[var(--color-background)]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="h-[calc(100vh-64px)] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-500 bg-background">
            <div className="px-6 py-2  shrink-0">
                <PageHeader 
                    title="Conversations" 
                    description="Chat with your contacts" 
                />
            </div>
            
            <div className="flex-1  min-h-0 flex flex-col">
                <div className="flex flex-1  overflow-hidden h-full"> 
                    {/* Sidebar - Session List */}
                    <Card className={`flex flex-col w-full rounded-none md:w-80 lg:w-96 p-0 border-border shadow-sm border-r h-full shrink-0 ${selectedSessionId ? 'hidden md:flex' : 'flex'}`}>
                        <div className="p-4 border-b border-gray-100 bg-white shrink-0">
                            <div className="relative">
                                <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
                                <Input 
                                    className="w-full pl-9 py-2 bg-gray-50 border-gray-200" 
                                    placeholder="Search chats..." 
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto">
                            {filteredSessions.map(session => (
                                <div 
                                    key={session.id}
                                    onClick={() => setSelectedSessionId(session.id)}
                                    className={`p-4 border-b border-gray-50 cursor-pointer transition-colors hover:bg-gray-50 ${selectedSessionId === session.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''}`}
                                >
                                    <div className="flex justify-between items-start mb-1">
                                        <span className="font-semibold text-gray-900 truncate pr-2">
                                            {session.name || session.whatsapp}
                                        </span>
                                        <span className="text-xs text-gray-400 whitespace-nowrap">
                                            {new Date(session.updated_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-500 truncate h-5">
                                        {session.conversation && session.conversation.length > 0 
                                            ? session.conversation[session.conversation.length - 1].text 
                                            : <span className="italic text-gray-400">Tap to load messages</span>}
                                    </p>
                                </div>
                            ))}
                            {filteredSessions.length === 0 && (
                                <div className="p-8 text-center text-gray-400">
                                    No conversations found.
                                </div>
                            )}
                        </div>
                    </Card>

                    {/* Main Chat Area */}
                    <Card className={`flex-1 flex flex-col p-0 rounded-none border-border shadow-sm min-w-0 h-full overflow-hidden ${!selectedSessionId ? 'hidden md:flex' : 'flex'}`}>
                    {selectedSession ? (
                        <>
                            {/* Chat Header */}
                            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white shrink-0">
                                <div className="flex items-center gap-3">
                                    <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSelectedSessionId(null)}>
                                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                                    </Button>
                                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg">
                                        {(selectedSession.name || selectedSession.whatsapp || 'U')[0].toUpperCase()}
                                    </div>
                                    <div className="flex flex-col">
                                        <h3 className="font-semibold text-gray-900 leading-none mb-1">
                                            {selectedSession.name || 'Unknown Contact'}
                                        </h3>
                                        <span className="text-xs text-gray-500 font-mono">
                                            {selectedSession.whatsapp}
                                        </span>
                                    </div>
                                </div>
                                {/* <div className="flex gap-1">
                                    <Button variant="ghost" size="icon" className="text-gray-400 hover:text-gray-600">
                                        <Phone className="w-5 h-5" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="text-gray-400 hover:text-gray-600">
                                        <MoreVertical className="w-5 h-5" />
                                    </Button>
                                </div> */}
                            </div>

                            {/* Messages List - Main scrolling area */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#efe7dd] bg-opacity-30 min-w-0">
                               {/* WhatsApp-style repetitive background pattern could be added here if needed via CSS */}
                               {selectedSession.conversation && selectedSession.conversation.map((msg, idx) => (
                                   <div key={idx} className={`flex w-full ${msg.direction === 'out' ? 'justify-end' : 'justify-start'}`}>
                                       <div className={`max-w-[85%] rounded-lg px-4 py-2 shadow-sm relative break-words min-w-0 ${
                                           msg.direction === 'out' 
                                           ? 'bg-[#d9fdd3] text-gray-900 rounded-tr-none' 
                                           : 'bg-white text-gray-900 rounded-tl-none'
                                       }`}>
                                           {/* <p className="text-sm whitespace-pre-wrap break-words">{msg.text}</p> */}
                                            <FormattedMessage text={msg.text} />
                                           <div className={`text-[10px] mt-1 flex justify-end ${msg.direction === 'out' ? 'text-green-800/60' : 'text-gray-400'}`}>
                                               {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                           </div>
                                       </div>
                                   </div>
                               ))}
                               <div ref={messagesEndRef} />
                            </div>

                            {/* Input Area - Fixed at bottom */}
                            <div className="p-3 bg-gray-50 border-t border-gray-100 shrink-0">
                                <form onSubmit={handleSendMessage} className="flex items-end gap-2">
                                    <Button type="button" variant="ghost" size="icon" className="text-gray-500 hover:bg-gray-200 rounded-full">
                                        <Smile className="w-6 h-6" />
                                    </Button>
                                    <Button type="button" variant="ghost" size="icon" className="text-gray-500 hover:bg-gray-200 rounded-full">
                                        <Paperclip className="w-5 h-5" />
                                    </Button>
                                    <div className="flex-1 bg-white rounded-lg border border-gray-200 shadow-sm px-4 py-2 focus-within:ring-2 focus-within:ring-blue-100 focus-within:border-blue-400 transition-all">
                                        <input
                                            className="w-full bg-transparent border-none focus:outline-none text-sm resize-none max-h-32"
                                            placeholder="Type a message..."
                                            value={messageInput}
                                            onChange={(e) => setMessageInput(e.target.value)}
                                        />
                                    </div>
                                    <Button type="submit" className="rounded-full w-10 h-10 p-0 flex items-center justify-center bg-[#00a884] hover:bg-[#008f6f] text-white shadow-sm">
                                        <Send className="w-5 h-5 ml-0.5" />
                                    </Button>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center bg-[#f0f2f5] text-gray-500 h-full"> 
                             <div className="w-32 h-32 bg-gray-200 rounded-full mb-4 flex items-center justify-center">
                                 <Phone className="w-12 h-12 text-gray-400" />
                             </div>
                             <h3 className="text-xl font-light text-gray-700">WhatsApp for Business</h3>
                             <p className="mt-2 text-sm text-gray-400 max-w-xs text-center">Select a conversation from the sidebar to start chatting.</p>
                        </div>
                    )}
                    </Card>
                </div>
            </div>
        </div>
    );
};

// Helper Component to parse and format WhatsApp text
const FormattedMessage = ({ text }) => {
    if (!text) return null;

    // Split by newlines to handle blocks
    const lines = text.split('\n');

    return (
        <div className="space-y-1 text-sm">
            {lines.map((line, i) => {
                const trimmed = line.trim();
                
                // 1. Handle Images: [IMAGE: url] or [IMAGE: id]
                const imageMatch = trimmed.match(/^\[IMAGE:\s*(.*?)\]$/);
                if (imageMatch) {
                    let imageSource = imageMatch[1];
                    // If it's just an ID (digits), construct the URL
                    if (!imageSource.startsWith('http')) {
                        imageSource = `${import.meta.env.VITE_API_BASE_URL}/media/${imageSource}.png`;
                    }

                    return (
                        <div key={i} className="my-2 rounded-lg overflow-hidden border border-gray-100 bg-gray-50">
                            <img 
                                src={imageSource} 
                                alt="Shared Image" 
                                className="w-full h-auto object-cover max-h-64" 
                                onError={(e) => {
                                    e.target.onerror = null; // Prevent infinite loop
                                    e.target.style.display = 'none';
                                }}
                            />
                        </div>
                    );
                }

                // 2. Handle Buttons: [Button: text]
                const buttonMatch = trimmed.match(/^\[Button:\s*(.*?)\]$/);
                if (buttonMatch) {
                   return (
                       <div key={i} className="my-2 text-center">
                           <div className="inline-block w-full bg-white text-[#00a884] font-medium py-2 px-4 rounded shadow-sm border border-gray-100 cursor-default hover:bg-gray-50 transition-colors">
                               {buttonMatch[1]}
                           </div>
                       </div>
                   );
                }

                // 3. Handle Regular Text with Bold formatting (*text*)
                if (!trimmed) {
                    return <div key={i} className="h-2" />; // Spacer for empty lines
                }

                // Split line by bold markers
                const parts = line.split(/(\*.*?\*)/g);
                return (
                    <div key={i} className="whitespace-pre-wrap break-words leading-relaxed">
                        {parts.map((part, j) => {
                            if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
                                return <strong key={j}>{part.slice(1, -1)}</strong>;
                            }
                            return <span key={j}>{part}</span>;
                        })}
                    </div>
                );
            })}
        </div>
    );
};

export default Conversations;
