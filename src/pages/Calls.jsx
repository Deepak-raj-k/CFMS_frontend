import React, { useState } from 'react';
import PageContainer from '../components/layout/PageContainer';
import { Card } from '../components/ui/Card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/Table';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import { Plus, Users, Upload, FileText, Clock, Minus, FileDown, Calendar } from 'lucide-react';

const Calls = () => {
  // Placeholder data - replace with API call later
  const [activeCalls] = useState([
    { id: 1, name: 'Outreach Campaign A', status: 'Running', agent: 'Support Bot 1', leads: 150, createdAt: new Date().toISOString() },
    { id: 2, name: 'Follow-up Batch', status: 'Paused', agent: 'Sales Bot', leads: 45, createdAt: new Date().toISOString() },
  ]);

  const [isCallModalOpen, setIsCallModalOpen] = useState(false);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  
  // Specific state for Batch Modal
  const [batchTab, setBatchTab] = useState('upload'); // 'upload' | 'contacts'
  const [sendTime, setSendTime] = useState('now'); // 'now' | 'schedule'
  const [concurrency, setConcurrency] = useState(1);

  // Dummy agents for dropdown
  const agents = [
      { label: 'Support Bot 1', value: '1' },
      { label: 'Sales Bot', value: '2' },
      { label: 'Receptionist Agent', value: '3' }
  ];

  // Dummy data
  const fromNumbers = [
      { label: '+1 (555) 123-4567', value: '+15551234567' },
      { label: '+1 (555) 987-6543', value: '+15559876543' }
  ];

  const countryCodes = [
      { label: 'US +1', value: '+1' },
      { label: 'GB +44', value: '+44' },
      { label: 'IN +91', value: '+91' }
  ];

  return (
    <PageContainer 
      title="Calls" 
      subtitle="Manage your active call campaigns and individual calls"
      actions={
        <div className="flex gap-3">
          <Button variant="outline" icon={Users} onClick={() => setIsBatchModalOpen(true)}>
            Create Batch Call
          </Button>
          <Button icon={Plus} onClick={() => setIsCallModalOpen(true)}>
            Create Call
          </Button>
        </div>
      }
    >
      <Card className="p-0 overflow-hidden border-[var(--color-border)] shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Campaign Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Agent</TableHead>
              <TableHead>Leads</TableHead>
              <TableHead>Created At</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {activeCalls.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-gray-500">
                  No calls or campaigns found. Create one to get started.
                </TableCell>
              </TableRow>
            ) : (
              activeCalls.map((call) => (
                <TableRow key={call.id}>
                  <TableCell className="font-medium">{call.name}</TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      call.status === 'Running' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {call.status}
                    </span>
                  </TableCell>
                  <TableCell>{call.agent}</TableCell>
                  <TableCell>{call.leads}</TableCell>
                  <TableCell>{new Date(call.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm">View</Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Create Single Call Modal */}
      <Modal
        isOpen={isCallModalOpen}
        onClose={() => setIsCallModalOpen(false)}
        title="Create New Call"
        footer={
            <div className="flex justify-end gap-3 w-full">
                <Button variant="ghost" onClick={() => setIsCallModalOpen(false)}>Cancel</Button>
                <Button onClick={() => setIsCallModalOpen(false)}>Create call</Button>
            </div>
        }
      >
        <div className="space-y-4">
            <Select 
                label="Agent"
                placeholder="Select an agent"
                options={agents}
                required
            />
            
            <Select 
                label="From Number"
                placeholder="Select a phone number"
                options={fromNumbers}
                required
            />

            <div>
                <label className="text-sm font-semibold text-slate-700 ml-1 block mb-1.5">
                    To Number <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                    <div className="w-[120px]">
                         <Select 
                            options={countryCodes} 
                            placeholder="+1"
                            onChange={() => {}}
                            className="w-full"
                         />
                    </div>
                    <div className="flex-1">
                        <Input 
                            placeholder="5551234567" 
                            className="w-full"
                        />
                    </div>
                </div>
                <p className="text-xs text-gray-500 mt-1.5 ml-1">Format: 5551234567 (10 digits)</p>
            </div>

            <Input 
                label="Recipient Name" 
                placeholder="Enter recipient name"
            />

            <Input 
                label="Recipient Company" 
                placeholder="Enter company name"
            />
        </div>
      </Modal>

      {/* Create Batch Call Modal */}
      <Modal
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
        title="Create Batch Call"
        size="3xl"
        footer={
            <div className="flex justify-between items-center w-full">
                <div className="flex gap-4 text-sm text-gray-500 font-medium">
                    <span className="flex items-center gap-1.5">
                        <Users className="w-4 h-4" /> 0 recipients
                    </span>
                    <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4" /> ~0 min estimated
                    </span>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setIsBatchModalOpen(false)}>Save Draft</Button>
                    <Button onClick={() => setIsBatchModalOpen(false)}>Send Now</Button>
                </div>
            </div>
        }
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[65vh] overflow-hidden">
            
            {/* Left Column: Form Info */}
            <div className="overflow-y-auto pr-2 space-y-8 pb-4">
                
                {/* 1. Batch Information */}
                <section>
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-1.5 bg-blue-50 rounded-lg text-blue-600">
                             <Users className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900">Batch Information</h3>
                            <p className="text-xs text-gray-500">Basic details for your batch call</p>
                        </div>
                    </div>
                    <div className="space-y-4 pl-1">
                        <Input 
                            label="Batch Call Name"
                            placeholder="Enter batch name..."
                            required
                        />
                        <Select 
                            label="From Number" 
                            options={fromNumbers}
                            placeholder="Select number"
                            required
                        />
                    </div>
                </section>

                {/* 2. Recipients */}
                <section>
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-1.5 bg-green-50 rounded-lg text-green-600">
                             <Users className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900">Recipients</h3>
                            <p className="text-xs text-gray-500">Add contacts to your batch call</p>
                        </div>
                    </div>

                    <div className="bg-gray-50/50 p-1.5 rounded-lg flex gap-1 mb-4">
                        <button 
                            onClick={() => setBatchTab('upload')}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${batchTab === 'upload' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            <Upload className="w-4 h-4" /> Upload CSV
                        </button>
                        <button 
                            onClick={() => setBatchTab('contacts')}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${batchTab === 'contacts' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            <Users className="w-4 h-4" /> Select Contacts (0)
                        </button>
                    </div>

                    {batchTab === 'upload' && (
                        <div className="space-y-3">
                            <button className="flex items-center gap-2 text-xs font-medium text-gray-600 border border-gray-200 rounded px-3 py-1.5 hover:bg-gray-50">
                                <FileDown className="w-3.5 h-3.5" /> Download the template
                            </button>
                             <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center text-center hover:bg-gray-50 transition-colors cursor-pointer group bg-white">
                                <div className="w-10 h-10 bg-gray-100 text-gray-500 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                    <Upload className="w-5 h-5" />
                                </div>
                                <p className="text-sm font-medium text-gray-900">Choose a csv or drag & drop it here.</p>
                                <p className="text-xs text-gray-500 mt-1">Up to 50 MB</p>
                            </div>
                        </div>
                    )}
                </section>

                {/* 3. Send Options */}
                <section>
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-1.5 bg-purple-50 rounded-lg text-purple-600">
                             <Clock className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900">Send Options</h3>
                            <p className="text-xs text-gray-500">Configure when and how to send calls</p>
                        </div>
                    </div>
                    
                    <div className="space-y-5">
                         <div>
                            <label className="text-sm font-semibold text-slate-700 block mb-2">When to send the calls</label>
                            <div className="flex gap-4">
                                <div 
                                    onClick={() => setSendTime('now')}
                                    className={`flex-1 border rounded-lg p-3 cursor-pointer transition-all flex items-center justify-center gap-2 font-medium text-sm ${sendTime === 'now' ? 'border-blue-500 bg-blue-50 text-blue-700 ring-1 ring-blue-500' : 'border-gray-200 hover:border-gray-300'}`}
                                >
                                    Send Now
                                </div>
                                <div 
                                    onClick={() => setSendTime('schedule')}
                                    className={`flex-1 border rounded-lg p-3 cursor-pointer transition-all flex items-center justify-center gap-2 font-medium text-sm ${sendTime === 'schedule' ? 'border-blue-500 bg-blue-50 text-blue-700 ring-1 ring-blue-500' : 'border-gray-200 hover:border-gray-300'}`}
                                >
                                    Schedule
                                </div>
                            </div>
                         </div>

                         {sendTime === 'schedule' && (
                             <div className="animate-in fade-in slide-in-from-top-1">
                                <Input 
                                    icon={Calendar}
                                    placeholder="Select date and time"
                                    type="datetime-local"
                                />
                             </div>
                         )}

                         <div>
                            <label className="text-sm font-semibold text-slate-700 block mb-2">Reserved Concurrency for Other Calls</label>
                            <p className="text-xs text-gray-500 mb-2">Number of concurrency reserved for all other calls, such as inbound calls.</p>
                            <div className="flex items-center gap-3">
                                <button onClick={() => setConcurrency(Math.max(0, concurrency - 1))} className="w-9 h-9 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50">
                                    <Minus className="w-4 h-4 text-gray-600" />
                                </button>
                                <div className="w-16 h-9 flex items-center justify-center border border-gray-200 rounded-lg font-mono font-medium">
                                    {concurrency}
                                </div>
                                <button onClick={() => setConcurrency(concurrency + 1)} className="w-9 h-9 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50">
                                    <Plus className="w-4 h-4 text-gray-600" />
                                </button>
                            </div>
                         </div>
                    </div>
                </section>
            </div>

            {/* Right Column: Preview */}
            <div className="hidden lg:flex flex-col border-l border-gray-100 pl-8 h-full">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="font-semibold text-gray-900">Recipients Preview</h3>
                    <span className="px-2 py-0.5 bg-gray-100 rounded-full text-xs font-medium text-gray-600">1 contacts</span>
                </div>
                
                <div className="flex-1 overflow-hidden border border-gray-200 rounded-xl bg-white shadow-sm flex flex-col">
                     <div className="p-4 border-b border-gray-100 bg-gray-50/50">
                        <h4 className="text-sm font-semibold text-gray-900">Recipients</h4>
                     </div>
                     <div className="flex-1 overflow-auto">
                        <Table className="w-full">
                            <TableHeader>
                                <TableRow className="bg-gray-50/50 hover:bg-gray-50/50">
                                    <TableHead className="whitespace-nowrap min-w-[60px]">ID</TableHead>
                                    <TableHead className="whitespace-nowrap min-w-[140px]">phone number</TableHead>
                                    <TableHead className="whitespace-nowrap min-w-[160px]">ignore e164 validation</TableHead>
                                    <TableHead className="whitespace-nowrap min-w-[140px]">dynamic variable1</TableHead>
                                    <TableHead className="whitespace-nowrap min-w-[140px]">dynamic variable2</TableHead>
                                    <TableHead className="whitespace-nowrap min-w-[100px]">status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <TableRow>
                                    <TableCell>1</TableCell>
                                    <TableCell>+918610808451</TableCell>
                                    <TableCell>false</TableCell>
                                    <TableCell className="text-gray-400 italic">-</TableCell>
                                    <TableCell className="text-gray-400 italic">-</TableCell>
                                    <TableCell>
                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">
                                            valid
                                        </span>
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                     </div>
                </div>
            </div>

        </div>
      </Modal>

    </PageContainer>
  );
};

export default Calls;
