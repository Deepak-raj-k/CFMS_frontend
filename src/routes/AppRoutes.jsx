import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Dashboard from '../pages/Dashboard';
import VoiceAgents from '../pages/VoiceAgents';
import CreateVoiceAgent from '../pages/CreateVoiceAgent';
import AgentDetails from '../pages/AgentDetails';
import CallLogs from '../pages/CallLogs';
import Conversations from '../pages/Conversations';
import Analytics from '../pages/Analytics';
import Settings from '../pages/Settings';
import SignIn from '../pages/auth/SignIn';
import SignUp from '../pages/auth/SignUp';
import ForgotPassword from '../pages/auth/ForgotPassword';

import ProtectedRoute from '../components/auth/ProtectedRoute';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Auth Routes - Standalone */}
      <Route path="/signin" element={<SignIn />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Main App Routes - Protected */}
      <Route path="/" element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }>
        {/* Redirect root to dashboard if needed, or just Component */}
        <Route index element={<Dashboard />} />
        
        <Route path="agents" element={<VoiceAgents />} />
        <Route path="agents/create" element={<CreateVoiceAgent />} />
        <Route path="agents/:id" element={<AgentDetails />} />
        {/* Reuse Create form for Edit if we had time, or just show Details for now */}
        <Route path="agents/:id/edit" element={<CreateVoiceAgent />} /> 

        <Route path="call-logs" element={<CallLogs />} />
        <Route path="conversations" element={<Conversations />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="settings" element={<Settings />} />
        
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
