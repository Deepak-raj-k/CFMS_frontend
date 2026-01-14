import React, { useEffect, useState } from 'react';
import { MessageSquare, Clock } from 'lucide-react';
import PageContainer from '../components/layout/PageContainer';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import Button from '../components/common/Button';
import { mockApi } from '../services/api';

const Conversations = () => {
  const [conversations, setConversations] = useState([]);
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedConversation, setSelectedConversation] = useState(null);

  useEffect(() => {
    Promise.all([mockApi.getConversations(), mockApi.getCalls()]).then(([convs, callsData]) => {
        // Enrich conversations with call data
        const enriched = convs.map(c => {
            const call = callsData.find(call => call.id === c.callId);
            return { ...c, ...call }; // Merge call details
        });
        setConversations(enriched);
        setCalls(callsData);
        setLoading(false);
    });
  }, []);

  const columns = [
    { 
        header: 'ID', 
        accessor: 'id', 
        render: (row) => <span className="font-mono text-xs text-gray-500">#{row.id}</span>
    },
    { header: 'Agent', accessor: 'agent' },
    { header: 'Caller', accessor: 'callerId' },
    { 
        header: 'Action', 
        accessor: 'id',
        render: (row) => (
            <Button size="sm" variant="ghost" onClick={() => setSelectedConversation(row)}>
                View Transcript
            </Button>
        )
    }
  ];

  return (
    <PageContainer title="Conversations">
      <Table 
        columns={columns} 
        data={conversations} 
        isLoading={loading} 
        emptyMessage="No conversations recorded."
      />

      <Modal
        isOpen={!!selectedConversation}
        onClose={() => setSelectedConversation(null)}
        title="Conversation Transcript"
        size="lg"
        footer={
            <Button onClick={() => setSelectedConversation(null)}>Close</Button>
        }
      >
        {selectedConversation && (
            <div className="space-y-4">
                <div className="flex items-center gap-4 text-sm text-gray-500 border-b border-gray-100 pb-4">
                    <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {new Date(selectedConversation.timestamp).toLocaleString()}
                    </div>
                    <div>Duration: {selectedConversation.duration}</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap text-gray-800 leading-relaxed border border-gray-100">
                    {selectedConversation.transcript}
                </div>
            </div>
        )}
      </Modal>
    </PageContainer>
  );
};

export default Conversations;
