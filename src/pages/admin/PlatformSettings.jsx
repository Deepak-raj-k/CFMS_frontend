import React, { useState, useEffect } from 'react';
import { 
    Settings, Shield, Lock, Bell, Mail, 
    Upload, Save, RefreshCw, Image as ImageIcon
} from 'lucide-react';
import PageContainer from '../../components/layout/PageContainer';
import { Button } from '../../components/ui/Button';
import { Toggle } from '../../components/ui/Toggle';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Card } from '../../components/ui/Card';
import { useToast } from '../../context/ToastContext';
import { platformSettingsApi } from '../../services/platformSettings.api';
import { API_URL } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/cn';

const SettingsSection = ({ icon: Icon, title, description, children, className }) => (
    <Card className={cn("overflow-hidden border-[var(--color-border)] shadow-sm h-full flex flex-col", className)}>
        <div className="p-6 border-b border-[var(--color-border)] bg-[var(--color-background)]/50 flex items-start gap-4">
            <div className="p-2 bg-[var(--color-surface)] rounded-lg border border-[var(--color-border)] shadow-sm">
                <Icon className="w-5 h-5 text-[var(--color-text-secondary)]" />
            </div>
            <div>
                <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">{title}</h3>
                <p className="text-sm text-[var(--color-text-secondary)] mt-0.5">{description}</p>
            </div>
        </div>
        <div className="p-6 space-y-6 flex-1">
            {children}
        </div>
    </Card>
);

const PlatformSettings = () => {
    const { success, error } = useToast();
    const { loadPlatformSettings } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    // --- State Management ---
    const [initialSettings, setInitialSettings] = useState({});

    const [general, setGeneral] = useState({
        platformName: '',
        supportEmail: '',
        timezone: 'UTC',
        logoUrl: '' 
    });

    const [security, setSecurity] = useState({
        minPasswordLength: 8,
        requireSpecialChars: false,
        requireNumbers: false,
        sessionTimeout: 60,
        maxLoginAttempts: 5,
        passwordLoginEnabled: true
    });

    const [auth, setAuth] = useState({
        emailAuth: true,
        googleAuth: false,
        googleClientId: '',
        allowedDomains: ''
    });

    const [email, setEmail] = useState({
        fromEmail: '',
        fromName: '',
        footerText: ''
    });

    const [notifications, setNotifications] = useState({
        lowCreditThreshold: 20,
        enableSystemNotifs: true,
        enableEmailNotifs: true
    });

    // Mapping Constants
    const KEY_MAP = {
        'platform_name': (val) => setGeneral(prev => ({ ...prev, platformName: val })),
        'support_email': (val) => setGeneral(prev => ({ ...prev, supportEmail: val })),
        'default_timezone': (val) => setGeneral(prev => ({ ...prev, timezone: val })),
        'platform_logo_url': (val) => setGeneral(prev => ({ ...prev, logoUrl: val })),

        'security_min_password_length': (val) => setSecurity(prev => ({ ...prev, minPasswordLength: parseInt(val) || 8 })),
        'security_require_special_chars': (val) => setSecurity(prev => ({ ...prev, requireSpecialChars: val === 'true' || val === true })),
        'security_require_numbers': (val) => setSecurity(prev => ({ ...prev, requireNumbers: val === 'true' || val === true })),
        'security_session_timeout': (val) => setSecurity(prev => ({ ...prev, sessionTimeout: parseInt(val) || 60 })),
        'security_max_login_attempts': (val) => setSecurity(prev => ({ ...prev, maxLoginAttempts: parseInt(val) || 5 })),
        'security_password_login_enabled': (val) => setSecurity(prev => ({ ...prev, passwordLoginEnabled: val === 'true' || val === true })),

        'auth_email_enabled': (val) => setAuth(prev => ({ ...prev, emailAuth: val === 'true' || val === true })),
        'auth_google_enabled': (val) => setAuth(prev => ({ ...prev, googleAuth: val === 'true' || val === true })),
        'auth_google_client_id': (val) => setAuth(prev => ({ ...prev, googleClientId: val })),
        'auth_allowed_domains': (val) => setAuth(prev => ({ ...prev, allowedDomains: val })),

        'email_from_address': (val) => setEmail(prev => ({ ...prev, fromEmail: val })),
        'email_from_name': (val) => setEmail(prev => ({ ...prev, fromName: val })),
        'email_footer_text': (val) => setEmail(prev => ({ ...prev, footerText: val })),

        'notif_low_credit_threshold': (val) => setNotifications(prev => ({ ...prev, lowCreditThreshold: parseInt(val) || 20 })),
        'notif_system_enabled': (val) => setNotifications(prev => ({ ...prev, enableSystemNotifs: val === 'true' || val === true })),
        'notif_email_enabled': (val) => setNotifications(prev => ({ ...prev, enableEmailNotifs: val === 'true' || val === true })),
    };

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        setIsLoading(true);
        try {
            const response = await platformSettingsApi.getSettings();
            if (response.success && Array.isArray(response.data)) {
                const fetchedInitialSettings = {};
                response.data.forEach(setting => {
                   const setter = KEY_MAP[setting.key];
                   if (setter) {
                       setter(setting.value);
                       fetchedInitialSettings[setting.key] = setting.value;
                   }
                });
                setInitialSettings(fetchedInitialSettings);
            }
        } catch (err) {
            console.error("Failed to load settings", err);
            error("Failed to load platform settings");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async () => {
        setIsLoading(true);
        const allSettings = [
            { key: 'platform_name', value: String(general.platformName || '') },
            { key: 'support_email', value: String(general.supportEmail || '') },
            { key: 'default_timezone', value: String(general.timezone || '') },
            
            { key: 'security_min_password_length', value: String(security.minPasswordLength || 0) },
            { key: 'security_require_special_chars', value: String(security.requireSpecialChars) },
            { key: 'security_require_numbers', value: String(security.requireNumbers) },
            { key: 'security_session_timeout', value: String(security.sessionTimeout || 0) },
            { key: 'security_max_login_attempts', value: String(security.maxLoginAttempts || 0) },
            { key: 'security_password_login_enabled', value: String(security.passwordLoginEnabled) },

            { key: 'auth_email_enabled', value: String(auth.emailAuth) },
            { key: 'auth_google_enabled', value: String(auth.googleAuth) },
            { key: 'auth_google_client_id', value: String(auth.googleClientId || '') },
            { key: 'auth_allowed_domains', value: String(auth.allowedDomains || '') },

            { key: 'email_from_address', value: String(email.fromEmail || '') },
            { key: 'email_from_name', value: String(email.fromName || '') },
            { key: 'email_footer_text', value: String(email.footerText || '') },

            { key: 'notif_low_credit_threshold', value: String(notifications.lowCreditThreshold || 0) },
            { key: 'notif_system_enabled', value: String(notifications.enableSystemNotifs) },
            { key: 'notif_email_enabled', value: String(notifications.enableEmailNotifs) },
        ];

        const changedSettings = allSettings.filter(setting => {
            const initialValue = initialSettings[setting.key];
            const hasChanged = initialValue === undefined || String(initialValue) !== setting.value;
            return hasChanged;
        });

        if (changedSettings.length === 0) {
            success('No changes to save');
            setIsLoading(false);
            return;
        }

        try {
            await platformSettingsApi.updateSettings(changedSettings);
            success('Platform settings updated successfully');
            fetchSettings();
            loadPlatformSettings();
        } catch (err) {
            console.error("Failed to save settings", err);
            error("Failed to save changes");
        } finally {
            setIsLoading(false);
        }
    };
    
    const [selectedLogoFile, setSelectedLogoFile] = useState(null);

    const handleLogoFileSelect = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 2 * 1024 * 1024) {
            error("File size must be less than 2MB");
            return;
        }

        if (!['image/jpeg', 'image/png', 'image/svg+xml'].includes(file.type)) {
            error("Only JPG, PNG, and SVG files are allowed");
            return;
        }

        setSelectedLogoFile(file);
        const previewUrl = URL.createObjectURL(file);
        setGeneral(prev => ({ ...prev, logoUrl: previewUrl }));
    };

    const handleUploadClick = async () => {
        if (!selectedLogoFile) return;

        setIsUploading(true);
        try {
            await platformSettingsApi.uploadLogo(selectedLogoFile);
            success("Logo uploaded successfully");
            setSelectedLogoFile(null);
            fetchSettings();
            loadPlatformSettings();
        } catch (err) {
            console.error("Logo upload failed", err);
            error("Failed to upload logo");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <PageContainer 
            title="Platform Settings" 
            subtitle="Configure global system behavior, security, and branding"
            action={
                <Button onClick={handleSave} isLoading={isLoading} className="gap-2">
                    <Save className="w-4 h-4" /> Save Changes
                </Button>
            }
        >
            <div className="max-w-[1600px] mx-auto grid grid-cols-1 xl:grid-cols-2 gap-6 pb-12">
                
                {/* A. General Settings - Full Width for better layout with logo */}
                <div className="xl:col-span-2">
                    <SettingsSection 
                        icon={Settings} 
                        title="General Settings" 
                        description="Basic platform identity and localization configurations"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Input 
                                label="Platform Name" 
                                value={general.platformName}
                                onChange={(e) => setGeneral({ ...general, platformName: e.target.value })}
                                placeholder="e.g. Acme Corp Portal"
                            />
                            <Input 
                                label="Support Email" 
                                type="email"
                                value={general.supportEmail}
                                onChange={(e) => setGeneral({ ...general, supportEmail: e.target.value })}
                                placeholder="support@domain.com"
                            />
                            <Select
                                label="Default Timezone"
                                value={general.timezone}
                                onChange={(e) => setGeneral({ ...general, timezone: e.target.value })}
                                options={[
                                    { value: 'UTC', label: 'UTC (Universal Coordinated Time)' },
                                    { value: 'EST', label: 'EST (Eastern Standard Time)' },
                                    { value: 'PST', label: 'PST (Pacific Standard Time)' },
                                    { value: 'IST', label: 'IST (India Standard Time)' },
                                    { value: 'GMT', label: 'GMT (Greenwich Mean Time)' }
                                ]}
                            />
                             <div className="col-span-1 md:col-span-2">
                                 <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">Platform Logo</label>
                                 <div className="p-4 border border-[var(--color-border)] rounded-xl bg-gray-50/50">
                                     <div className="flex items-center gap-6">
                                        {/* Existing Logo Display */}
                                        {general.logoUrl ? (
                                            <div className="shrink-0">
                                                <div className="w-20 h-20 rounded-lg border border-[var(--color-border)] bg-white p-2 flex items-center justify-center shadow-sm relative group overflow-hidden">
                                                    <img 
                                                        src={
                                                            general.logoUrl.startsWith('blob:') || general.logoUrl.startsWith('http') 
                                                            ? general.logoUrl 
                                                            : `${API_URL.replace('/api', '')}${general.logoUrl.startsWith('/') ? '' : '/'}${general.logoUrl}`
                                                        } 
                                                        alt="Platform Logo" 
                                                        className="max-w-full max-h-full object-contain" 
                                                    />
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="shrink-0 w-20 h-20 rounded-lg border border-dashed border-gray-300 bg-white flex items-center justify-center text-[var(--color-text-secondary)]">
                                                <ImageIcon className="w-6 h-6 opacity-30" />
                                            </div>
                                        )}

                                        {/* Upload Section */}
                                        <div className="flex-1">
                                            <label className={cn(
                                                "relative flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-[var(--color-border)] rounded-lg cursor-pointer bg-white hover:bg-gray-50 transition-colors group",
                                                isUploading && "opacity-50 pointer-events-none"
                                            )}>
                                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                    {isUploading ? (
                                                        <RefreshCw className="w-6 h-6 text-[var(--color-primary)] animate-spin mb-2" />
                                                    ) : (
                                                        <Upload className="w-6 h-6 text-gray-400 mb-2 group-hover:text-[var(--color-primary)] transition-colors" />
                                                    )}
                                                    <p className="text-sm text-[var(--color-text-secondary)]">
                                                        <span className="font-semibold text-[var(--color-text-primary)]">Click to upload</span> {selectedLogoFile ? `(${selectedLogoFile.name})` : 'new logo'}
                                                    </p>
                                                    <p className="text-xs text-[var(--color-text-secondary)] mt-1">SVG, PNG, JPG (Max 2MB)</p>
                                                </div>
                                                <input 
                                                    type="file" 
                                                    className="hidden" 
                                                    accept="image/png, image/jpeg, image/svg+xml"
                                                    onChange={handleLogoFileSelect}
                                                    disabled={isUploading}
                                                />
                                            </label>
                                        </div>

                                        {/* Save Button for Logo - Only if file selected */}
                                        {selectedLogoFile && !isUploading && (
                                            <div className="shrink-0">
                                                <Button 
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        handleUploadClick();
                                                    }}
                                                >
                                                    Upload
                                                </Button>
                                            </div>
                                        )}
                                     </div>
                                 </div>
                            </div>
                        </div>
                    </SettingsSection>
                </div>

                {/* B. Security Settings */}
                <SettingsSection 
                    icon={Shield} 
                    title="Security Policies" 
                    description="Authentication rules and session constraints"
                >
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <Input 
                            label="Min Password Length" 
                            type="number"
                            value={security.minPasswordLength}
                            onChange={(e) => setSecurity({ ...security, minPasswordLength: parseInt(e.target.value) })}
                        />
                        <Input 
                            label="Session Timeout (Minutes)" 
                            type="number"
                            value={security.sessionTimeout}
                            onChange={(e) => setSecurity({ ...security, sessionTimeout: parseInt(e.target.value) })}
                        />
                        <Input 
                            label="Max Login Attempts" 
                            type="number"
                            value={security.maxLoginAttempts}
                            onChange={(e) => setSecurity({ ...security, maxLoginAttempts: parseInt(e.target.value) })}
                        />
                     </div>
                     <div className="space-y-4 border-t border-[var(--color-border)] pt-6 mt-auto">
                        <div className="flex items-center justify-between">
                             <div className="flex flex-col">
                                 <span className="text-sm font-medium text-[var(--color-text-primary)]">Require Special Characters</span>
                                 <span className="text-xs text-[var(--color-text-secondary)]">Passwords must contain at least one special character (!@#$)</span>
                             </div>
                             <Toggle 
                                 checked={security.requireSpecialChars}
                                 onChange={(v) => setSecurity({ ...security, requireSpecialChars: v })}
                             />
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex flex-col">
                                <span className="text-sm font-medium text-[var(--color-text-primary)]">Require Numbers</span>
                                <span className="text-xs text-[var(--color-text-secondary)]">Passwords must contain at least one numeric digit</span>
                            </div>
                            <Toggle 
                                checked={security.requireNumbers}
                                onChange={(v) => setSecurity({ ...security, requireNumbers: v })}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                             <div className="flex flex-col">
                                 <span className="text-sm font-medium text-[var(--color-text-primary)]">Enable Password Login</span>
                                 <span className="text-xs text-[var(--color-text-secondary)]">Allow users to log in with Email and Password</span>
                             </div>
                             <Toggle 
                                 checked={security.passwordLoginEnabled}
                                 onChange={(v) => setSecurity({ ...security, passwordLoginEnabled: v })}
                             />
                        </div>
                     </div>
                </SettingsSection>

                {/* C. Authentication Providers */}
                <SettingsSection 
                    icon={Lock} 
                    title="Authentication Providers" 
                    description="Configure third-party login methods and restriction rules"
                >
                     <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="flex flex-col">
                                <span className="text-sm font-medium text-[var(--color-text-primary)]">Email / Password Auth</span>
                                <span className="text-xs text-[var(--color-text-secondary)]">Standard login flow</span>
                            </div>
                            <Toggle 
                                checked={auth.emailAuth}
                                onChange={(v) => setAuth({ ...auth, emailAuth: v })}
                            />
                        </div>
                        
                        <div className="p-4 bg-[var(--color-background)] rounded-xl border border-[var(--color-border)] space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="flex flex-col">
                                    <span className="text-sm font-medium text-[var(--color-text-primary)]">Google Sign-In</span>
                                    <span className="text-xs text-[var(--color-text-secondary)]">Allow users to login via Google Workspace</span>
                                </div>
                                <Toggle 
                                    checked={auth.googleAuth}
                                    onChange={(v) => setAuth({ ...auth, googleAuth: v })}
                                />
                            </div>
                            {auth.googleAuth && (
                                <Input 
                                    label="Google Client ID"
                                    placeholder="apps.googleusercontent.com"
                                    value={auth.googleClientId}
                                    onChange={(e) => setAuth({ ...auth, googleClientId: e.target.value })}
                                />
                            )}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">Allowed Email Domains</label>
                            <textarea
                                className="w-full px-4 py-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl focus:ring-2 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] outline-none transition-all text-sm"
                                rows={3}
                                placeholder="example.com, mycompany.org (Leave empty to allow all)"
                                value={auth.allowedDomains}
                                onChange={(e) => setAuth({ ...auth, allowedDomains: e.target.value })}
                            />
                            <p className="text-xs text-[var(--color-text-secondary)] mt-2">Comma separated list of allowed domains for registration.</p>
                        </div>
                     </div>
                </SettingsSection>

                {/* D. Email Settings */}
                <SettingsSection 
                    icon={Mail} 
                    title="Email & SMTP" 
                    description="Configuration for system outgoing emails"
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                         <Input 
                            label="From Email Address" 
                            type="email"
                            value={email.fromEmail}
                            onChange={(e) => setEmail({ ...email, fromEmail: e.target.value })}
                        />
                         <Input 
                            label="From Name" 
                            value={email.fromName}
                            onChange={(e) => setEmail({ ...email, fromName: e.target.value })}
                        />
                    </div>
                    <div className="mb-6">
                        <Input 
                            label="Email Footer Text" 
                            value={email.footerText}
                            onChange={(e) => setEmail({ ...email, footerText: e.target.value })}
                        />
                    </div>
                    <div className="flex justify-end mt-auto">
                        <Button variant="secondary" size="sm" icon={RefreshCw} className="text-xs">Test Email Configuration</Button>
                    </div>
                </SettingsSection>

                {/* E. Notification Settings */}
                <SettingsSection 
                    icon={Bell} 
                    title="System Notifications" 
                    description="Alert thresholds and delivery channels"
                >
                     <div className="mb-8">
                         <div className="flex justify-between mb-2">
                             <label className="text-sm font-medium text-[var(--color-text-primary)]">Low Credit Alert Threshold</label>
                             <span className="text-sm font-bold text-[var(--color-primary)]">{notifications.lowCreditThreshold}%</span>
                         </div>
                         <input 
                            type="range" 
                            min="5" 
                            max="50" 
                            step="5"
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[var(--color-primary)]"
                            value={notifications.lowCreditThreshold}
                            onChange={(e) => setNotifications({ ...notifications, lowCreditThreshold: parseInt(e.target.value) })}
                         />
                         <p className="text-xs text-[var(--color-text-secondary)] mt-2">Admins will be notified when organization credits drop below this percentage.</p>
                     </div>
                     <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex flex-col">
                                <span className="text-sm font-medium text-[var(--color-text-primary)]">Enable System Notifications</span>
                                <span className="text-xs text-[var(--color-text-secondary)]">In-app alerts for critical events</span>
                            </div>
                            <Toggle 
                                checked={notifications.enableSystemNotifs}
                                onChange={(v) => setNotifications({ ...notifications, enableSystemNotifs: v })}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                             <div className="flex flex-col">
                                 <span className="text-sm font-medium text-[var(--color-text-primary)]">Enable Email Notifications</span>
                                 <span className="text-xs text-[var(--color-text-secondary)]">Send email alerts for critical events</span>
                             </div>
                             <Toggle 
                                checked={notifications.enableEmailNotifs}
                                onChange={(v) => setNotifications({ ...notifications, enableEmailNotifs: v })}
                            />
                        </div>
                     </div>
                </SettingsSection>

            </div>
        </PageContainer>
    );
};

export default PlatformSettings;
