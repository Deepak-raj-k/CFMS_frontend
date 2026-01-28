import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowLeft } from 'lucide-react';
import AuthLayout from '../../components/auth/AuthLayout';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { authApi } from '../../services/auth.api';
import { useToast } from '../../context/ToastContext';

const ForgotPassword = () => {
    const navigate = useNavigate();
    const toast = useToast();
    const [step, setStep] = useState('email'); // 'email' | 'otp' | 'reset'
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // OTP State
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const otpRefs = useRef([]);

    // Reset Password State
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    
    // --- Step 1: Email Entry ---
    const handleEmailSubmit = async (e) => {
        e.preventDefault();
        if (!email) {
            toast.error('Please enter your email address');
            return;
        }
        setIsLoading(true);
        try {
            await authApi.forgotPassword(email);
            toast.success('OTP sent to your email');
            setStep('otp');
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Failed to send OTP');
        } finally {
            setIsLoading(false);
        }
    };

    // --- Step 2: OTP Verification ---
    const handleOtpChange = (index, value) => {
        if (isNaN(value)) return;
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Auto move to next input
        if (value && index < 5) {
            otpRefs.current[index + 1].focus();
        }
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            otpRefs.current[index - 1].focus();
        }
    };

    const handleOtpPaste = (e) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text').slice(0, 6).split('');
        if (pastedData.every(char => !isNaN(char))) {
            const newOtp = [...otp];
            pastedData.forEach((digit, i) => {
                if (i < 6) newOtp[i] = digit;
            });
            setOtp(newOtp);
            otpRefs.current[Math.min(pastedData.length, 5)].focus();
        }
    };

    const handleOtpSubmit = async (e) => {
        e.preventDefault();
        const otpValue = otp.join('');
        if (otpValue.length !== 6) {
            toast.error('Please enter a valid 6-digit OTP');
            return;
        }

        setIsLoading(true);
        try {
            await authApi.verifyOtp(email, otpValue);
            toast.success('OTP verified successfully');
            setStep('reset');
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Invalid OTP');
        } finally {
            setIsLoading(false);
        }
    };

    // --- Step 3: Password Reset ---
    const handleResetSubmit = async (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }
        if (newPassword.length < 6) {
            toast.error('Password must be at least 6 characters long');
            return;
        }

        setIsLoading(true);
        try {
            // New API call: updateOnlyPassword
            await authApi.updateOnlyPassword({ 
                email, 
                password: newPassword 
            });
            toast.success('Password reset successfully');
            
            setTimeout(() => {
                navigate('/signin');
            }, 2000);
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Failed to reset password');
            setIsLoading(false);
        }
    };

    // --- Render Logic ---

    // VIEW 1: Email Input
    if (step === 'email') {
        return (
            <AuthLayout 
                title="Reset your password" 
                subtitle={<>Remember your password? <Link to="/signin" className="font-medium text-blue-600 hover:text-blue-500">Sign in</Link></>}
            >
                <form className="space-y-6" onSubmit={handleEmailSubmit}>
                    <div className="text-sm text-gray-600 mb-4">
                        Enter your email address and we'll send you an OTP to reset your password.
                    </div>

                    <Input
                        label="Email address"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        icon={Mail}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="user@example.com"
                    />

                    <Button type="submit" isLoading={isLoading} className="w-full">
                        Send OTP
                    </Button>
                </form>
            </AuthLayout>
        );
    }

    // VIEW 2: OTP Input
    if (step === 'otp') {
        return (
            <AuthLayout 
                title="Verify OTP" 
                subtitle={`Enter the 6-digit code sent to ${email}`}
            >
                <form className="space-y-6" onSubmit={handleOtpSubmit}>
                    <div className="flex justify-between gap-2">
                        {otp.map((digit, index) => (
                            <input
                                key={index}
                                ref={el => otpRefs.current[index] = el}
                                type="text"
                                maxLength={1}
                                value={digit}
                                onChange={(e) => handleOtpChange(index, e.target.value)}
                                onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                onPaste={index === 0 ? handleOtpPaste : undefined}
                                className="w-12 h-12 text-center text-xl font-bold border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                        ))}
                    </div>

                    <Button type="submit" isLoading={isLoading} className="w-full">
                        Verify OTP
                    </Button>

                    <div className="text-center mt-4">
                        <button 
                            type="button"
                            onClick={() => setStep('email')}
                            className="text-sm text-gray-500 hover:text-gray-900 flex items-center justify-center gap-2 mx-auto"
                        >
                            <ArrowLeft className="w-3 h-3" />
                            Back to Email
                        </button>
                    </div>
                </form>
            </AuthLayout>
        );
    }

    // VIEW 3: Password Inputs
    if (step === 'reset') {
        return (
            <AuthLayout 
                title="Set New Password" 
                subtitle="Enter your new password below."
            >
                <form className="space-y-6" onSubmit={handleResetSubmit}>
                    <Input
                        label="New Password"
                        name="newPassword"
                        type="password"
                        required
                        icon={Lock}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password"
                    />

                    <Input
                        label="Confirm Password"
                        name="confirmPassword"
                        type="password"
                        required
                        icon={Lock}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm new password"
                    />

                    <Button type="submit" isLoading={isLoading} className="w-full">
                        Reset Password
                    </Button>
                </form>
            </AuthLayout>
        );
    }

    return null;
};

export default ForgotPassword;
