import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Eye, Edit2, Power } from 'lucide-react';
import PageContainer from '../components/layout/PageContainer';
import Table from '../components/common/Table';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { mockApi } from '../services/api';

const VoiceAgents = () => {
  const navigate = useNavigate();
  const [agents, setAgents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAgents();
  }, []);

  const loadAgents = async () => {
    setIsLoading(true);
    try {
      const data = await mockApi.getAgents();
      setAgents(data);
    } finally {
      setIsLoading(false);
    }
  };

  const columns = [
    { 
      header: 'Agent Name', 
      accessor: 'name',
      render: (row) => <span className="font-medium text-gray-900">{row.name}</span>
    },
    { 
      header: 'Status', 
      accessor: 'status',
      render: (row) => (
        <Badge variant={row.status === 'Active' ? 'success' : 'neutral'}>
          {row.status}
        </Badge>
      )
    },
    { header: 'Language', accessor: 'language' },
    { 
      header: 'Created Date', 
      accessor: 'created',
      render: (row) => new Date(row.created).toLocaleDateString()
    },
    {
      header: 'Actions',
      className: 'text-right',
      cellClassName: 'text-right',
      render: (row) => (
        <div className="flex justify-end gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            className="p-1 h-8 w-8 text-gray-500 hover:text-blue-600"
            onClick={(e) => { e.stopPropagation(); navigate(`/agents/${row.id}`); }}
            title="View Details"
          >
            <Eye className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="p-1 h-8 w-8 text-gray-500 hover:text-blue-600"
            onClick={(e) => { e.stopPropagation(); navigate(`/agents/${row.id}/edit`); }}
             title="Edit"
          >
            <Edit2 className="w-4 h-4" />
          </Button>
        </div>
      )
    }
  ];

  return (
    <PageContainer 
      title="Voice Agents" 
      action={
        <Button onClick={() => navigate('/agents/create')} icon={Plus}>
          Create New Agent
        </Button>
      }
    >
      <Table 
        columns={columns} 
        data={agents} 
        isLoading={isLoading}
        onRowClick={(row) => navigate(`/agents/${row.id}`)}
      />
    </PageContainer>
  );
};

export default VoiceAgents;
