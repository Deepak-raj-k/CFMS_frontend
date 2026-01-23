import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Info } from 'lucide-react';
import AuthLayout from '../../components/auth/AuthLayout';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import PasswordInput from '../../components/auth/PasswordInput';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { platformSettingsApi } from '../../services/platformSettings.api';
import { agentApi } from '../../services/agent.api';
import { API_URL } from '../../services/api';

const SignIn = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { success: toastSuccess, error: toastError } = useToast();
  const [formData, setFormData] = useState({ email: '', password: '', rememberMe: false });
  const [isLoading, setIsLoading] = useState(false);
  const [platformSettings, setPlatformSettings] = useState(null);

  useEffect(() => {
    const fetchPublicConfig = async () => {
        try {
            const response = await platformSettingsApi.getPublicConfig();
            if (response && response.data) {
                // If logo_url is relative, prepend the backend base URL (removing /api)
                let logoUrl = response.data.logo_url;
                if (logoUrl && !logoUrl.startsWith('http')) {
                    const baseUrl = API_URL.replace('/api', '');
                    logoUrl = `${baseUrl}${logoUrl}`;
                }
                
                setPlatformSettings({
                    ...response.data,
                    logo_url: logoUrl
                });
            }
        } catch (err) {
            console.error("Failed to fetch public config:", err);
        }
    };
    fetchPublicConfig();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ 
        ...prev, 
        [name]: type === 'checkbox' ? checked : value 
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
        await login(formData.email, formData.password);
        
        // Sync voice agents
        try {
            await agentApi.syncVoiceAgents();
        } catch (syncError) {
            console.warn("Voice agent sync failed:", syncError);
        }

        toastSuccess('Login successful');
        setTimeout(() => {
          navigate('/'); 
        }, 1000);
    } catch (err) {
        console.error("Login encountered error:", err);
        const errorMessage = err.response?.data?.message || err.message || 'Failed to sign in';
        toastError(errorMessage);
        setIsLoading(false);
    }
  };

  return (
    <AuthLayout 
        title="Welcome back" 
        subtitle={<>Please enter your details to sign in.</>}
        platformSettings={platformSettings}
    >
      <form className="space-y-6" onSubmit={handleSubmit}>
         {/* Demo Credentials Alert */}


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
