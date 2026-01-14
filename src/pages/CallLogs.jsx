import React, { useEffect, useState } from 'react';
import PageContainer from '../components/layout/PageContainer';
import Table from '../components/common/Table';
import Badge from '../components/common/Badge';
import { mockApi } from '../services/api';

const CallLogs = () => {
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    mockApi.getCalls().then(data => {
        setCalls(data);
        setLoading(false);
    });
  }, []);

  const columns = [
    { header: 'Caller ID', accessor: 'callerId', className: 'font-mono text-xs' },
    { header: 'Agent', accessor: 'agent' },
    { header: 'Duration', accessor: 'duration' },
    { 
        header: 'Status', 
        accessor: 'status', 
        render: (row) => (
            <Badge variant={row.status === 'Completed' ? 'success' : row.status === 'Missed' ? 'danger' : 'default'}>
                {row.status}
            </Badge>
        ) 
    },
    { 
        header: 'Timestamp', 
        accessor: 'timestamp', 
        render: (row) => new Date(row.timestamp).toLocaleString() 
    }
  ];

  return (
    <PageContainer title="Call Logs">
      <Table 
        columns={columns} 
        data={calls} 
        isLoading={loading}
      />
    </PageContainer>
  );
};

export default CallLogs;
