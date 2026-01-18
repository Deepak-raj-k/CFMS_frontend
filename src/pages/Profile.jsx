import React from 'react';
import PageContainer from '../components/layout/PageContainer';
import { Card } from '../components/ui/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Shield, Key } from 'lucide-react';

const Profile = () => {
    const { user } = useAuth();

    return (
        <PageContainer title="Profile" subtitle="Manage your personal information">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Profile Overview Card */}
                <div className="lg:col-span-1">
                    <Card className="p-6 flex flex-col items-center text-center">
                        <div className="w-24 h-24 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 mb-4">
                            <span className="text-3xl font-bold">
                                {user?.first_name?.[0] || user?.email?.[0]?.toUpperCase() || 'U'}
                            </span>
                        </div>
                        <h2 className="text-xl font-bold text-gray-900">
                            {user?.first_name} {user?.last_name}
                        </h2>
                        <p className="text-gray-500 text-sm mb-4">{user?.email}</p>
                        
                        <div className="w-full border-t border-gray-100 pt-4 mt-2">
                             <div className="flex justify-between items-center py-2">
                                <span className="text-sm text-gray-500">Role</span>
                                <span className="text-sm font-medium bg-purple-50 text-purple-700 px-3 py-1 rounded-full">
                                    {user?.role?.name || 'User'}
                                </span>
                             </div>
                             <div className="flex justify-between items-center py-2">
                                <span className="text-sm text-gray-500">Status</span>
                                <span className="text-sm font-medium text-green-600">Active</span>
                             </div>
                        </div>
                    </Card>
                </div>

                {/* Edit Profile Form */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="p-6">
                        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-100">
                            <User className="w-5 h-5 text-gray-400" />
                            <h3 className="text-lg font-semibold text-gray-900">Personal Information</h3>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Input 
                                label="First Name" 
                                placeholder="Enter first name" 
                                defaultValue={user?.first_name}
                            />
                            <Input 
                                label="Last Name" 
                                placeholder="Enter last name" 
                                defaultValue={user?.last_name}
                            />
                            <div className="md:col-span-2">
                                <Input 
                                    label="Email Address" 
                                    icon={Mail}
                                    defaultValue={user?.email}
                                    disabled
                                    helperText="Email address cannot be changed"
                                />
                            </div>
                        </div>
                        
                        <div className="mt-6 flex justify-end">
                            <Button>Save Changes</Button>
                        </div>
                    </Card>

                    <Card className="p-6">
                        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-100">
                            <Shield className="w-5 h-5 text-gray-400" />
                            <h3 className="text-lg font-semibold text-gray-900">Security</h3>
                        </div>
                        
                        <div className="space-y-4">
                            <p className="text-sm text-gray-500 mb-4">Change your password to keep your account secure.</p>
                            
                            <Input 
                                type="password"
                                label="Current Password" 
                                icon={Key}
                                placeholder="Enter current password"
                            />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Input 
                                    type="password"
                                    label="New Password" 
                                    icon={Key}
                                    placeholder="Enter new password"
                                />
                                <Input 
                                    type="password"
                                    label="Confirm New Password" 
                                    icon={Key}
                                    placeholder="Confirm new password"
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end">
                            <Button variant="outline">Update Password</Button>
                        </div>
                    </Card>
                </div>
            </div>
        </PageContainer>
    );
};

export default Profile;
