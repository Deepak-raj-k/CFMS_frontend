import React, { useState, useEffect } from 'react';
import PageContainer from '../components/layout/PageContainer';
import { Card } from '../components/ui/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Shield, Key } from 'lucide-react';
import { authApi } from '../services/auth.api';
import { useToast } from '../context/ToastContext';

const Profile = () => {
    const { user } = useAuth();
    const toast = useToast();
    const [profileData, setProfileData] = useState(null);
    const [username, setUsername] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const userId = user?.id || user?.userId || user?._id;
        console.log("Profile page user state:", user);
        
        if (userId) {
            console.log("User ID found, fetching profile data for:", userId);
            fetchProfileData(userId);
        } else {
            console.warn("User ID missing or user is null:", user);
        }
    }, [user]);

    const fetchProfileData = async (idOfUser) => {
        try {
            const userId = idOfUser || user?.id; // Fallback
            const response = await authApi.getUserData(userId);
            if (response.success) {
                setProfileData(response.data);
                setUsername(response.data.username);
            }
        } catch (error) {
            console.error("Failed to fetch user data", error);
            toast.error("Failed to load profile data");
        }
    };

    const handleUpdateUsername = async () => {
        if (!username.trim()) {
            toast.error("Username cannot be empty");
            return;
        }

        const userId = user?.id || user?.userId || user?._id;
        if (!userId) {
            toast.error("User ID not found");
            return;
        }

        setLoading(true);
        try {
            const response = await authApi.updateUsername(userId, username);
            if (response.success) {
                toast.success(response.data.message || "Username updated successfully");
                setProfileData(prev => ({ ...prev, username: response.data.username }));
                setUsername(response.data.username);
            }
        } catch (error) {
            console.error("Update failed", error);
            toast.error(error.response?.data?.message || "Failed to update username");
        } finally {
            setLoading(false);
        }
    };

    const [passwords, setPasswords] = useState({
        current: '',
        new: '',
        confirm: ''
    });

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswords(prev => ({ ...prev, [name]: value }));
    };

    const handleUpdatePassword = async () => {
        if (!passwords.new) {
            toast.error("New password cannot be empty");
            return;
        }
        if (passwords.new !== passwords.confirm) {
            toast.error("New passwords do not match");
            return;
        }
        // Optional: length check
        if (passwords.new.length < 6) {
            toast.error("Password should be at least 6 characters");
            return;
        }

        setLoading(true);
        try {
            const response = await authApi.updatePassword(passwords.new);
            if (response.success) {
                toast.success(response.message || "Password updated successfully");
                setPasswords({ current: '', new: '', confirm: '' });
            }
        } catch (error) {
            console.error("Password update failed", error);
            toast.error(error.response?.data?.message || "Failed to update password");
        } finally {
            setLoading(false);
        }
    };

    const displayUser = profileData || user;

    return (
        <PageContainer title="Profile" subtitle="Manage your personal information">
            <div className="space-y-6">
            <div className="mb-8">
                {/* Profile Header Banner */}
                <div className="h-28 w-full bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl shadow-sm"></div>
                
                {/* Profile Info Section */}
                <div className="px-8">
                    <div className="flex items-end">
                        {/* Avatar - Negative margin to overlap banner */}
                        <div className="-mt-16 relative">
                            <div className="w-32 h-32 bg-white rounded-full p-1 shadow-lg">
                                <div className="w-full h-full bg-purple-100 rounded-full flex items-center justify-center text-purple-600">
                                    <span className="text-4xl font-bold">
                                        {displayUser?.username?.[0]?.toUpperCase() || displayUser?.email?.[0]?.toUpperCase() || 'U'}
                                    </span>
                                </div>
                            </div>
                        </div>
                        
                        {/* User Details */}
                        <div className="ml-6 mb-4">
                            <h2 className="text-2xl font-bold text-gray-900">{displayUser?.username}</h2>
                            <p className="text-gray-500 mb-2">{displayUser?.email}</p>
                            <div className="flex gap-2">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                    {displayUser?.role?.name || 'User'}
                                </span>
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${displayUser?.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                    {displayUser?.isActive ? 'Active' : 'Inactive'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Personal Information */}
                    <Card className="p-6">
                        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-100">
                            <User className="w-5 h-5 text-gray-400" />
                            <h3 className="text-lg font-semibold text-gray-900">Personal Information</h3>
                        </div>
                        
                        <div className="space-y-6">
                            <Input 
                                label="Username" 
                                placeholder="Enter username" 
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            />
                            
                            <Input 
                                label="Email Address" 
                                icon={Mail}
                                value={displayUser?.email || ''}
                                disabled
                                helperText="Email address cannot be changed"
                            />

                            <div className="flex justify-end pt-2">
                                <Button onClick={handleUpdateUsername} disabled={loading}>
                                    {loading ? 'Saving...' : 'Save Changes'}
                                </Button>
                            </div>
                        </div>
                    </Card>

                    {/* Security */}
                    <Card className="p-6">
                        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-100">
                            <Shield className="w-5 h-5 text-gray-400" />
                            <h3 className="text-lg font-semibold text-gray-900">Security</h3>
                        </div>
                        
                        <div className="space-y-4">
                            <p className="text-sm text-gray-500 mb-4">Change your password to keep your account secure.</p>
                            
                            <Input 
                                type="password"
                                name="current"
                                label="Current Password" 
                                icon={Key}
                                placeholder="Enter current password"
                                value={passwords.current}
                                onChange={handlePasswordChange}
                            />
                            
                            <Input 
                                type="password"
                                name="new"
                                label="New Password" 
                                icon={Key}
                                placeholder="Enter new password"
                                value={passwords.new}
                                onChange={handlePasswordChange}
                            />
                            
                            <Input 
                                type="password"
                                name="confirm"
                                label="Confirm New Password" 
                                icon={Key}
                                placeholder="Confirm new password"
                                value={passwords.confirm}
                                onChange={handlePasswordChange}
                            />

                            <div className="flex justify-end pt-2">
                                <Button variant="outline" onClick={handleUpdatePassword} disabled={loading}>
                                    Update Password
                                </Button>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </PageContainer>
    );
};

export default Profile;
