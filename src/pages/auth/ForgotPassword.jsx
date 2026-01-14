import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, CheckCircle } from 'lucide-react';
import AuthLayout from '../../components/auth/AuthLayout';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { authApi } from '../../services/auth.api';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
        await authApi.forgotPassword(email);
        setIsSubmitted(true);
    } finally {
        setIsLoading(false);
    }
  };

  if (isSubmitted) {
      return (
        <AuthLayout title="Check your email">
            <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <p className="text-sm text-gray-500 mb-6">
                    We have sent a password reset link to <span className="font-medium text-gray-900">{email}</span>.
                </p>
                <Link to="/signin">
                    <Button variant="secondary" fullWidth className="w-full">
                        Back to sign in
                    </Button>
                </Link>
            </div>
        </AuthLayout>
      );
  }

  return (
    <AuthLayout 
        title="Reset your password" 
        subtitle={<>Remember your password? <Link to="/signin" className="font-medium text-blue-600 hover:text-blue-500">Sign in</Link></>}
    >
      <form className="space-y-6" onSubmit={handleSubmit}>
        <div className="text-sm text-gray-600 mb-4">
            Enter your email address and we'll send you a link to reset your password.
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
        />

        <div>
          <Button 
            type="submit" 
            isLoading={isLoading} 
            className="w-full"
          >
            Send Reset Link
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
};

export default ForgotPassword;
