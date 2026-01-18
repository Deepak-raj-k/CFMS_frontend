
import React, { useEffect, useState } from 'react';
import { rbacApi } from '../../services/rbac.api';
import { clsx } from 'clsx';
import Button from '../../components/common/Button';
import Select from '../../components/common/Select';
import PageContainer from '../../components/layout/PageContainer';
import { useToast } from '../../context/ToastContext';

const RolePermissions = () => {
    const toast = useToast();
    const [roles, setRoles] = useState([]);
    const [selectedRole, setSelectedRole] = useState('');
    const [modules, setModules] = useState([]); // modules contain screens
    // We assume backend has an API to get ALL modules with screens, but currently we have:
    // getModules(), getScreens().
    // We might need to construct the tree manually.
    
    const [screens, setScreens] = useState([]);
    const [actions, setActions] = useState([]);
    
    // State for permissions being edited
    // Map: screenId -> { enabled: bool, actions: [actionIds] }
    const [permissions, setPermissions] = useState({});

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadInitialData();
    }, []);

    const loadInitialData = async () => {
        try {
            const [rolesRes, modulesRes, screensRes, actionsRes] = await Promise.all([
                rbacApi.getRoles(),
                rbacApi.getModules(),
                rbacApi.getScreens(),
                rbacApi.getActions()
            ]);
            
            // Safely handle API responses that might be { success: true, data: [...] } or direct array
            const getResData = (res) => res.data || res;

            const rolesData = getResData(rolesRes);
            const modulesData = getResData(modulesRes);
            const screensData = getResData(screensRes);
            const actionsData = getResData(actionsRes);
            
            setRoles(Array.isArray(rolesData) ? rolesData.map(r => ({ value: r.id, label: r.name })) : []);
            setModules(Array.isArray(modulesData) ? modulesData : []);
            setScreens(Array.isArray(screensData) ? screensData : []);
            setActions(Array.isArray(actionsData) ? actionsData : []);
        } catch (error) {
            console.error("Failed to load initial data", error);
        }
    };

    const handleRoleChange = async (e) => {
        const roleId = e.target.value;
        setSelectedRole(roleId);
        if (!roleId) return;

        setLoading(true);
        try {
            // Fetch current permissions for this role
            const currentMenu = await rbacApi.getMenuByRole(roleId);
            
            const newPerms = {};
            
            // Helper to recursively process items and find matches in master 'screens' list
            const processItem = (item) => {
                if (item.screens && item.screens.length > 0) {
                    item.screens.forEach(processItem);
                } else {
                    // It's a screen item. Try to match it with our master list.
                    let match = screens.find(s => s.id === item.id);
                    // If no ID match, try matching by Route
                    if (!match && item.route) {
                        match = screens.find(s => s.route === item.route);
                    }
                    // If still no match, try matching by Name (risky but useful fallback)
                    if (!match && item.name) {
                        match = screens.find(s => s.name?.toLowerCase() === item.name?.toLowerCase());
                    }

                    if (match) {
                        // Found the master screen definition. Mark as enabled.
                        // Map actions if they exist in the response
                        let actionIds = [];
                        if (item.actions && Array.isArray(item.actions)) {
                             // If actions are objects { id, name }, map to IDs. If strings or numbers, use as is.
                             actionIds = item.actions.map(a => (typeof a === 'object' ? a.id : a));
                        } else if (item.actionIds) {
                            actionIds = item.actionIds;
                        }

                        newPerms[match.id] = { 
                            enabled: true, 
                            actions: actionIds
                        };
                    }
                }
            };

            const menuData = currentMenu.data || currentMenu; // Handle response wrapper
            if (Array.isArray(menuData)) {
                 menuData.forEach(processItem);
            }
            
            setPermissions(newPerms);

        } catch (error) {
            console.error("Failed to load role permissions", error);
            toast.error("Failed to load existing permissions");
        } finally {
            setLoading(false);
        }
    };

    const toggleScreen = (screenId) => {
        setPermissions(prev => {
            const current = prev[screenId] || { enabled: false, actions: [] };
            return {
                ...prev,
                [screenId]: { ...current, enabled: !current.enabled }
            };
        });
    };

    const toggleAction = (screenId, actionId) => {
        setPermissions(prev => {
            const current = prev[screenId] || { enabled: false, actions: [] };
            const currentActions = current.actions || [];
            const newActions = currentActions.includes(actionId)
                ? currentActions.filter(a => a !== actionId)
                : [...currentActions, actionId];
            
            return {
                ...prev,
                [screenId]: { ...current, enabled: true, actions: newActions } // auto enable screen if action selected
            };
        });
    };

    const handleSave = async () => {
        if (!selectedRole) return;
        try {
            // Construct payload
            // Payload structure depends on backend.
            // Assuming: { roleId, permissions: [ { screenId, actions: [id, id] } ] }
            const payload = {
                permissions: Object.keys(permissions)
                    .filter(key => permissions[key].enabled)
                    .map(key => ({
                        screenId: parseInt(key, 10),
                        actionIds: permissions[key].actions
                    }))
            };

            await rbacApi.savePermissions(selectedRole, payload);
            toast.success('Permissions saved successfully');
        } catch (error) {
            console.error("Failed to save", error);
            toast.error('Failed to save permissions');
        }
    };

    return (
        <PageContainer title="Role Permissions" subtitle="Assign screens and actions to roles">
            <div className="max-w-md mb-8">
                <Select
                    label="Select Role"
                    options={roles}
                    value={selectedRole}
                    onChange={handleRoleChange}
                />
            </div>

            {selectedRole && (
                <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
                    {loading ? <div className="text-center py-4">Loading permissions...</div> : (
                        <div className="space-y-6">
                            {modules.map(module => {
                                const moduleScreens = screens.filter(s => s.menuModule?.id === module.id || s.moduleId === module.id);
                                if (moduleScreens.length === 0) return null;

                                return (
                                    <div key={module.id} className="mb-10 last:mb-0 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                        <div className="flex items-center gap-3 mb-5 border-b border-slate-100 pb-2">
                                            <div className="h-6 w-1 rounded-full bg-indigo-500"></div>
                                            <h3 className="font-bold text-lg text-slate-800 tracking-tight">{module.name}</h3>
                                        </div>
                                        
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-5">
                                            {moduleScreens.map(screen => {
                                                const perm = permissions[screen.id] || { enabled: false, actions: [] };
                                                const isEnabled = perm.enabled;

                                                return (
                                                    <div 
                                                        key={screen.id} 
                                                        className={clsx(
                                                            "relative p-5 rounded-2xl border transition-all duration-300 group flex flex-col h-full",
                                                            isEnabled 
                                                                ? "bg-indigo-50/40 border-indigo-200 shadow-sm ring-1 ring-indigo-500/10" 
                                                                : "bg-white border-slate-200/60 hover:border-slate-300 hover:shadow-md hover:shadow-slate-200/40"
                                                        )}
                                                    >
                                                        {/* Header: Checkbox + Name */}
                                                        <div className="flex items-start gap-3 mb-4">
                                                            <div className="relative flex items-center pt-0.5">
                                                                <input 
                                                                    type="checkbox" 
                                                                    id={`screen-${screen.id}`}
                                                                    className="peer sr-only"
                                                                    checked={isEnabled}
                                                                    onChange={() => toggleScreen(screen.id)}
                                                                />
                                                                <label 
                                                                    htmlFor={`screen-${screen.id}`}
                                                                    className={clsx(
                                                                        "w-5 h-5 rounded-md border flex items-center justify-center cursor-pointer transition-all duration-200 shadow-sm",
                                                                        isEnabled 
                                                                            ? "bg-indigo-600 border-indigo-600 text-white scale-100" 
                                                                            : "bg-white border-slate-300 text-transparent hover:border-indigo-400 group-hover:scale-110"
                                                                    )}
                                                                >
                                                                    <svg className="w-3.5 h-3.5 stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth="3.5">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                                                    </svg>
                                                                </label>
                                                            </div>
                                                            <div className="flex-1">
                                                                <label 
                                                                    htmlFor={`screen-${screen.id}`} 
                                                                    className={clsx(
                                                                        "font-semibold text-base cursor-pointer select-none transition-colors",
                                                                        isEnabled ? "text-indigo-950" : "text-slate-700 group-hover:text-slate-900"
                                                                    )}
                                                                >
                                                                    {screen.name}
                                                                </label>
                                                                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                                                                    Access controls for {screen.name}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        
                                                        {/* Actions Divider */}
                                                        <div className={clsx("h-px w-full transition-colors mb-4", isEnabled ? "bg-indigo-200/40" : "bg-slate-100/80")}></div>

                                                        {/* Actions List */}
                                                        <div className="flex-1">
                                                            {isEnabled && actions.length > 0 ? (
                                                                <div className="space-y-3 animate-in fade-in zoom-in-95 duration-300 origin-top">
                                                                    <p className="text-[10px] font-bold text-indigo-400/80 uppercase tracking-widest pl-1">
                                                                        Allowed Actions
                                                                    </p>
                                                                    <div className="flex flex-wrap gap-2">
                                                                        {actions.map(action => {
                                                                            const isActionEnabled = perm.actions?.includes(action.id);
                                                                            return (
                                                                                <label 
                                                                                    key={action.id} 
                                                                                    className={clsx(
                                                                                        "relative px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all duration-200 select-none flex items-center gap-2",
                                                                                        isActionEnabled 
                                                                                            ? "bg-indigo-600 text-white shadow-sm ring-1 ring-indigo-600" 
                                                                                            : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 ring-1 ring-transparent"
                                                                                    )}
                                                                                >
                                                                                    <input 
                                                                                        type="checkbox" 
                                                                                        className="sr-only"
                                                                                        checked={isActionEnabled || false}
                                                                                        onChange={() => toggleAction(screen.id, action.id)}
                                                                                    />
                                                                                    {/* Indication Dot */}
                                                                                    <div className={clsx(
                                                                                        "w-1.5 h-1.5 rounded-full shrink-0 transition-colors",
                                                                                         isActionEnabled ? "bg-white" : "bg-slate-400 group-hover:bg-indigo-500"
                                                                                    )}></div>
                                                                                    {action.name}
                                                                                </label>
                                                                            );
                                                                        })}
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <div className="h-full flex items-center justify-center py-6 text-slate-400 text-sm italic bg-slate-50/50 rounded-xl ">
                                                                    {isEnabled ? "No actions available" : "Enable screen to configure actions"}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    <div className="mt-8 flex justify-end">
                        <Button size="lg" onClick={handleSave}>Save Permissions</Button>
                    </div>
                </div>
            )}
        </PageContainer>
    );
};

export default RolePermissions;
