import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, User } from 'lucide-react';
import AuthLayout from '../../components/auth/AuthLayout';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import PasswordInput from '../../components/auth/PasswordInput';
import { authApi } from '../../services/auth.api';

const SignUp = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ 
      fullName: '', 
      email: '', 
      password: '', 
      confirmPassword: '',
      agreeTerms: false
  });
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
    setError('');

    if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        return;
    }

    if (!formData.agreeTerms) {
        setError('You must accept the terms and conditions');
        return;
    }

    setIsLoading(true);

    try {
        await authApi.register({ 
            name: formData.fullName, 
            email: formData.email, 
            password: formData.password 
        });
        // Auto sign in or redirect to login
        navigate('/'); 
    } catch (err) {
        setError(err.message || 'Failed to create account');
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <AuthLayout 
        title="Create an account" 
        subtitle={<>Already have an account? <Link to="/signin" className="font-medium text-blue-600 hover:text-blue-500">Sign in</Link></>}
    >
      <form className="space-y-6" onSubmit={handleSubmit}>
        {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
                {error}
            </div>
        )}

        <Input
            label="Full Name"
            name="fullName"
            type="text"
            required
            icon={User}
            value={formData.fullName}
            onChange={handleChange}
        />

        <Input
            label="Email address"
            name="email"
            type="email"
            required
            icon={Mail}
            value={formData.email}
            onChange={handleChange}
        />

        <PasswordInput
            label="Password"
            name="password"
            required
            value={formData.password}
            onChange={handleChange}
        />

        <PasswordInput
            label="Confirm Password"
            name="confirmPassword"
            required
            value={formData.confirmPassword}
            onChange={handleChange}
        />

        <div className="flex items-center">
            <input
              id="agree-terms"
              name="agreeTerms"
              type="checkbox"
              checked={formData.agreeTerms}
              onChange={handleChange}
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="agree-terms" className="ml-2 block text-sm text-gray-900">
              I agree to the <a href="#" className="text-blue-600 hover:text-blue-500">Terms</a> and <a href="#" className="text-blue-600 hover:text-blue-500">Privacy Policy</a>
            </label>
        </div>

        <div>
          <Button 
            type="submit" 
            isLoading={isLoading} 
            className="w-full"
          >
            Create account
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
};

export default SignUp;
