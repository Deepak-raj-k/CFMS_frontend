import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../components/layout/PageContainer';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import Toggle from '../components/common/Toggle';
import Button from '../components/common/Button';
import { agentApi } from '../services/agent.api';
import { LANGUAGES } from '../utils/constants';

const CreateVoiceAgent = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    language: 'en-US',
    voiceType: 'Neural-1',
    greeting: '',
    fallback: '',
    enabled: true
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleToggle = (val) => {
    setFormData(prev => ({ ...prev, enabled: val }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await agentApi.createAgent(formData);
      navigate('/agents');
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageContainer title="Create Voice Agent">
      <div className="max-w-2xl bg-white rounded-xl border border-gray-100 shadow-sm p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-100 pb-2">Basic Information</h3>
            
            <Input
              label="Agent Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Customer Support Bot"
              required
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                placeholder="Describe the agent's purpose..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Select
                label="Language"
                name="language"
                options={LANGUAGES}
                value={formData.language}
                onChange={handleChange}
              />
              <Select
                label="Voice Type"
                name="voiceType"
                options={[
                  { value: 'Neural-1', label: 'Neural Voice 1 (Female)' },
                  { value: 'Neural-2', label: 'Neural Voice 2 (Male)' },
                ]}
                value={formData.voiceType}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="space-y-6 pt-6">
             <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-100 pb-2">Conversation Config</h3>
             
             <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">Greeting Prompt</label>
              <textarea
                name="greeting"
                value={formData.greeting}
                onChange={handleChange}
                rows={3}
                className="block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                placeholder="What should the agent say first?"
              />
            </div>

             <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">Fallback Prompt</label>
              <textarea
                name="fallback"
                value={formData.fallback}
                onChange={handleChange}
                rows={2}
                className="block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                placeholder="What should the agent say if it doesn't understand?"
              />
            </div>

            <Toggle
              label="Enable Agent"
              description="Make this agent active immediately upon creation"
              checked={formData.enabled}
              onChange={handleToggle}
            />
          </div>
          
          <div className="pt-6 border-t border-gray-100 flex gap-4 justify-end">
            <Button type="button" variant="secondary" onClick={() => navigate('/agents')}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Create Agent
            </Button>
          </div>
        </form>
      </div>
    </PageContainer>
  );
};

export default CreateVoiceAgent;
