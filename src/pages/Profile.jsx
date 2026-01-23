import React, { useState, useEffect, useRef } from 'react';
import PageContainer from '../components/layout/PageContainer';
import { Card } from '../components/ui/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import PasswordInput from '../components/auth/PasswordInput';
import Modal from '../components/common/Modal'; // Import Modal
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
    
    // OTP & Password Update State
    const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
    const [otpLoading, setOtpLoading] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const otpInputRefs = useRef([]);
    const [newPasswords, setNewPasswords] = useState({ new: '', confirm: '' });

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

    // --- OTP & Password Logic ---

    const handleInitiatePasswordUpdate = async () => {
        const email = user?.email || profileData?.email;
        if (!email) {
            toast.error("User email not found");
            return;
        }
        
        setIsOtpModalOpen(true);
        setOtpSent(false);
        setOtpLoading(true);
        setOtp(['', '', '', '', '', '']); // Reset OTP
        setNewPasswords({ new: '', confirm: '' }); // Reset Passwords

        try {
            const response = await authApi.sendOtp(email);
            if (response.success || response.data?.success) {
                toast.success(response.data?.message || response.message || "OTP sent successfully");
                setOtpSent(true);
            } else {
                toast.error("Failed to send OTP");
            }
        } catch (error) {
            console.error("OTP send failed", error);
            toast.error("Failed to send OTP");
        } finally {
            setOtpLoading(false);
        }
    };

    const handleOtpChange = (index, value) => {
        if (isNaN(value)) return;
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Auto-focus next input
        if (value && index < 5) {
            otpInputRefs.current[index + 1]?.focus();
        }
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            otpInputRefs.current[index - 1]?.focus();
        }
    };

    const handleNewPasswordChange = (e) => {
        const { name, value } = e.target;
        setNewPasswords(prev => ({ ...prev, [name]: value }));
    };

    const handleFinalizePasswordUpdate = async () => {
        const otpValue = otp.join('');
        if (otpValue.length !== 6) {
            toast.error("Please enter a valid 6-digit OTP");
            return;
        }
        if (!newPasswords.new) {
            toast.error("New password cannot be empty");
            return;
        }
        if (newPasswords.new !== newPasswords.confirm) {
            toast.error("Passwords do not match");
            return;
        }

        const email = user?.email || profileData?.email;
        setOtpLoading(true);

        try {
            const payload = {
                email: email,
                otp: otpValue,
                password: newPasswords.new
            };
            const response = await authApi.updatePassword(payload);
            
            if (response.success) {
                toast.success(response.data?.message || response.message || "Password updated successfully");
                setIsOtpModalOpen(false);
            } 
        } catch (error) {
            console.error("Password update failed", error);
            const msg = error.response?.data?.message || "Failed to verify OTP or update password";
            toast.error(msg);
        } finally {
            setOtpLoading(false);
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
                                <Button 
                                    onClick={handleUpdateUsername} 
                                    disabled={loading || !username || username === profileData?.username}
                                >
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
                            <p className="text-sm text-gray-500 mb-4">Update your password securely using One-Time Password (OTP) verification.</p>
                            
                            <div className="flex justify-start">
                                <Button variant="outline" onClick={handleInitiatePasswordUpdate} disabled={loading}>
                                    Update Password
                                </Button>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            {/* OTP & Password Update Modal */}
            <Modal
                isOpen={isOtpModalOpen}
                onClose={() => setIsOtpModalOpen(false)}
                title="Verify OTP & Update Password"
                size="md"
            >
                <div className="space-y-6">
                    <div className="text-center">
                        <p className="text-sm text-gray-600 mb-4">
                            We have sent a 6-digit OTP to <strong>{displayUser?.email}</strong>. 
                            Please enter it below to verify your identity.
                        </p>
                        
                        {/* OTP Input Grid */}
                        <div className="flex justify-center gap-2 mb-6">
                            {otp.map((digit, index) => (
                                <input
                                    key={index}
                                    ref={el => otpInputRefs.current[index] = el}
                                    type="text"
                                    maxLength="1"
                                    className="w-10 h-12 text-center text-xl font-bold border border-gray-300 rounded-lg focus:border-purple-600 focus:ring-1 focus:ring-purple-600 outline-none transition-all"
                                    value={digit}
                                    onChange={(e) => handleOtpChange(index, e.target.value)}
                                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                />
                            ))}
                        </div>
                    </div>

                    {/* New Password Inputs */}
                    <div className="space-y-4 border-t border-gray-100 pt-4">
                        <PasswordInput 
                            name="new"
                            label="New Password" 
                            placeholder="Enter new password"
                            value={newPasswords.new}
                            onChange={handleNewPasswordChange}
                        />
                        <PasswordInput 
                            name="confirm"
                            label="Confirm Password" 
                            placeholder="Confirm new password"
                            value={newPasswords.confirm}
                            onChange={handleNewPasswordChange}
                        />
                    </div>

                    <div className="flex justify-end pt-2">
                         <div className="flex gap-3">
                             <Button variant="outline" onClick={() => setIsOtpModalOpen(false)}>
                                 Cancel
                             </Button>
                             <Button onClick={handleFinalizePasswordUpdate} disabled={otpLoading || !otpSent}>
                                 {otpLoading ? 'Verifying & Updating...' : 'Verify & Update'}
                             </Button>
                         </div>
                    </div>
                </div>
            </Modal>
        </PageContainer>
    );
};

export default Profile;
