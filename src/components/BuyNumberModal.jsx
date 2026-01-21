import React, { useState } from 'react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Select } from './ui/Select';

const AddNumberModal = ({ isOpen, onClose }) => {
    const [formData, setFormData] = useState({
        phoneNumber: '',
        terminationUri: '',
        sipTrunkUsername: '',
        sipTrunkPassword: '',
        nickname: '',
        outboundTransport: 'tcp'
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = () => {
        // TODO: Implement logic to save the number
        console.log('Saving number:', formData);
        onClose();
    };

    return (
        <Modal 
            isOpen={isOpen} 
            onClose={onClose} 
            title="Add Phone Number"
            size="md"
        >
            <div className="space-y-4">
                <Input 
                    label="Phone Number"
                    placeholder="Enter phone number" 
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                />
                
                <Input 
                    label="Termination URI"
                    placeholder="Enter termination URI (NOT Retell SIP server uri)" 
                    name="terminationUri"
                    value={formData.terminationUri}
                    onChange={handleChange}
                />

                <Input 
                    label="SIP Trunk User Name (Optional)"
                    placeholder="Enter SIP Trunk User Name" 
                    name="sipTrunkUsername"
                    value={formData.sipTrunkUsername}
                    onChange={handleChange}
                />

                <Input 
                    label="SIP Trunk Password (Optional)"
                    placeholder="Enter SIP Trunk Password" 
                    name="sipTrunkPassword"
                    value={formData.sipTrunkPassword}
                    onChange={handleChange}
                />

                <Input 
                    label="Nickname (Optional)"
                    placeholder="Enter Nickname" 
                    name="nickname"
                    value={formData.nickname}
                    onChange={handleChange}
                />

                <Select
                    label="Outbound Transport"
                    options={[
                        { value: 'tcp', label: 'TCP' },
                        { value: 'udp', label: 'UDP' },
                        { value: 'tls', label: 'TLS' }
                    ]}
                    value={formData.outboundTransport}
                    onChange={(e) => setFormData(prev => ({ ...prev, outboundTransport: e.target.value }))}
                />

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                    <Button variant="ghost" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSave}>
                        Save
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default AddNumberModal;
