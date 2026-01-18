import React, { useEffect, useState } from 'react';
import PageContainer from '../components/layout/PageContainer';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/Table';
import { agentApi } from '../services/agent.api';
import { Phone, Clock, User } from 'lucide-react';

const CallLogs = () => {
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    agentApi.getCalls().then(data => {
        setCalls(data || []);
        setLoading(false);
    }).catch(err => {
        console.error(err);
        setCalls([]);
        setLoading(false);
    });
  }, []);

  return (
    <PageContainer 
        title="Call Logs" 
        subtitle="History of all voice agent interactions"
    >
      <Card className="p-0 overflow-hidden border-[var(--color-border)] shadow-sm">
      <Table>
        <TableHeader>
            <TableRow className="bg-[var(--color-background)] hover:bg-[var(--color-background)]">
                <TableHead>Caller ID</TableHead>
                <TableHead>Agent</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Timestamp</TableHead>
            </TableRow>
        </TableHeader>
        <TableBody>
            {loading ? (
                 <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                        <div className="flex justify-center">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[var(--color-primary)]"></div>
                        </div>
                    </TableCell>
                </TableRow>
            ) : calls.length === 0 ? (
                 <TableRow>
                    <TableCell colSpan={5} className="h-32 text-center text-[var(--color-text-secondary)]">
                        <div className="flex flex-col items-center gap-2">
                             <Phone className="w-8 h-8 opacity-20" />
                             <p>No calls recorded yet.</p>
                        </div>
                    </TableCell>
                </TableRow>
            ) : (
                calls.map((row, index) => (
                    <TableRow key={index} className="hover:bg-gray-50">
                        <TableCell className="font-mono text-xs text-[var(--color-text-secondary)]">
                            {row.callerId}
                        </TableCell>
                        <TableCell>
                            <div className="flex items-center gap-2">
                                <User className="w-4 h-4 text-gray-400" />
                                <span className="text-sm font-medium text-[var(--color-text-primary)]">{row.agent}</span>
                            </div>
                        </TableCell>
                        <TableCell>
                            <div className="flex items-center gap-2 text-[var(--color-text-secondary)]">
                                <Clock className="w-4 h-4 opacity-50" />
                                <span>{row.duration}</span>
                            </div>
                        </TableCell>
                        <TableCell>
                            <Badge variant={row.status === 'Completed' ? 'success' : row.status === 'Missed' ? 'error' : 'default'}>
                                {row.status}
                            </Badge>
                        </TableCell>
                        <TableCell className="text-[var(--color-text-secondary)] text-sm">
                            {new Date(row.timestamp).toLocaleString()}
                        </TableCell>
                    </TableRow>
                ))
            )}
        </TableBody>
      </Table>
      </Card>
    </PageContainer>
  );
};

export default CallLogs;
