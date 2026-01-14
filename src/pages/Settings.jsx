import React, { useState } from 'react';
import { Bell, Globe, Shield, Moon } from 'lucide-react';
import PageContainer from '../components/layout/PageContainer';
import Toggle from '../components/common/Toggle';
import Select from '../components/common/Select';
import Button from '../components/common/Button';

const SettingsSection = ({ icon: Icon, title, children }) => (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden mb-6">
        <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex items-center gap-2">
            <Icon className="w-5 h-5 text-gray-500" />
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        </div>
        <div className="p-6 space-y-6">
            {children}
        </div>
    </div>
);

const Settings = () => {
    const [notifications, setNotifications] = useState(true);
    const [darkMode, setDarkMode] = useState(false);
    const [language, setLanguage] = useState('en-US');

    return (
        <PageContainer title="Settings">
            <div className="max-w-3xl">
                <SettingsSection icon={Bell} title="Notifications">
                    <Toggle 
                        label="Email Notifications" 
                        description="Receive digests of weekly call stats"
                        checked={notifications} 
                        onChange={setNotifications} 
                    />
                    <Toggle 
                        label="Alert System" 
                        description="Get notified immediately on system errors"
                        checked={true} 
                        onChange={() => {}} 
                    />
                </SettingsSection>

                <SettingsSection icon={Globe} title="Regional Settings">
                    <Select 
                        label="Default System Language" 
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        options={[
                            { label: 'English (US)', value: 'en-US' },
                            { label: 'English (UK)', value: 'en-GB' },
                            { label: 'Spanish', value: 'es-ES' }
                        ]}
                    />
                </SettingsSection>

                <SettingsSection icon={Shield} title="Security">
                     <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <div>
                            <p className="font-medium text-gray-900">API Access</p>
                            <p className="text-sm text-gray-500">Manage API keys for external integrations</p>
                        </div>
                        <Button variant="secondary" size="sm">Manage Keys</Button>
                    </div>
                </SettingsSection>

                <div className="flex justify-end pt-4">
                    <Button>Save Changes</Button>
                </div>
            </div>
        </PageContainer>
    );
};

export default Settings;
