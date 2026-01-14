import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Info } from 'lucide-react';
import AuthLayout from '../../components/auth/AuthLayout';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import PasswordInput from '../../components/auth/PasswordInput';
import { authApi } from '../../services/auth.api';

const SignIn = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '', rememberMe: false });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ 
        ...prev, 
        [name]: type === 'checkbox' ? checked : value 
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
        const response = await authApi.login(formData.email, formData.password);
        localStorage.setItem('auth_token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
        navigate('/'); 
    } catch (err) {
        setError(err.message || 'Failed to sign in');
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <AuthLayout 
        title="Welcome back" 
        subtitle={<>Please enter your details to sign in.</>}
    >
      <form className="space-y-6" onSubmit={handleSubmit}>
         {/* Demo Credentials Alert */}
        <div className="rounded-md bg-blue-50 p-4 border border-blue-100 flex gap-3">
            <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">Demo Credentials:</p>
                <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                    <span className="text-blue-600">Email:</span>
                    <code className="font-mono bg-blue-100/50 px-1 rounded">admin@voiceadmin.com</code>
                    <span className="text-blue-600">Pass:</span>
                    <code className="font-mono bg-blue-100/50 px-1 rounded">admin123</code>
                </div>
            </div>
        </div>

        {error && (
            <div className="rounded-md bg-red-50 p-3 border border-red-200 text-sm text-red-600 animate-in fade-in slide-in-from-top-2">
                {error}
            </div>
        )}

        <Input
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            required
            icon={Mail}
            value={formData.email}
            onChange={handleChange}
            className="py-1"
        />

        <div>
            <PasswordInput
                label="Password"
                name="password"
                autoComplete="current-password"
                required
                value={formData.password}
                onChange={handleChange}
                className="py-1"
            />
            <div className="flex items-center justify-between mt-2">
                <div className="flex items-center">
                    <input
                    id="remember-me"
                    name="rememberMe"
                    type="checkbox"
                    checked={formData.rememberMe}
                    onChange={handleChange}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-500">
                    Remember me
                    </label>
                </div>
                <div className="text-sm">
                    <Link to="/forgot-password" className="font-medium text-blue-600 hover:text-blue-500 transition-colors">
                    Forgot password?
                    </Link>
                </div>
            </div>
        </div>

        <div className="pt-2">
          <Button 
            type="submit" 
            isLoading={isLoading} 
            className="w-full h-11 text-base shadow-lg shadow-blue-600/20"
          >
            Sign in
          </Button>
        </div>

        <div className="text-center text-sm text-gray-500">
            Don't have an account?{' '}
            <Link to="/signup" className="font-medium text-blue-600 hover:text-blue-500 transition-colors">
                Sign up for free
            </Link>
        </div>
      </form>
    </AuthLayout>
  );
};

export default SignIn;
