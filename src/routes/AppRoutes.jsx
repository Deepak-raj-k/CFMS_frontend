import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Dashboard from '../pages/Dashboard';
import PlatformDashboard from '../pages/admin/PlatformDashboard';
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
import Unauthorized from '../pages/Unauthorized';
import Users from '../pages/admin/Users';
import Roles from '../pages/admin/Roles';
import Modules from '../pages/admin/Modules';
import Screens from '../pages/admin/Screens';
import RolePermissions from '../pages/admin/RolePermissions';
import Organizations from '../pages/admin/Organizations';
import SubscriptionPlans from '../pages/admin/SubscriptionPlans';
import SystemLogs from '../pages/admin/SystemLogs';
import PlatformSettings from '../pages/admin/PlatformSettings';
import MySubscription from '../pages/MySubscription';
import Feedbacks from '../pages/Feedbacks';

import ProtectedRoute from '../components/auth/ProtectedRoute';

import Calls from '../pages/Calls';
import Profile from '../pages/Profile';
import PhoneNumbers from '../pages/PhoneNumbers';
import Calculator from '../pages/Calculator';
import WhatsappDashboard from '../pages/whatsapp/WhatsappDashboard';
import WhatsappContacts from '../pages/whatsapp/Contacts';
import WhatsappConversations from '../pages/whatsapp/Conversations';
import WhatsappCampaigns from '../pages/whatsapp/Campaigns';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Auth Routes - Standalone */}
      <Route path="/signin" element={<SignIn />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Unauthorized Page */}
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Main App Routes - Protected */}
      <Route path="/" element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        
        {/* === Platform Routes === */}
        <Route path="platform">
            <Route path="dashboard" element={<PlatformDashboard />} />
            <Route path="users" element={<Users />} />
            <Route path="roles-permissions" element={<RolePermissions />} />
            <Route path="roles" element={<Roles />} /> {/* Keep for backward compat if needed, or remove if strictly following JSON */}
            <Route path="settings" element={<PlatformSettings />} />
            <Route path="audit-logs" element={<SystemLogs />} />
            
            {/* Extras not in JSON but likely needed */}
            <Route path="organizations" element={<Organizations />} />
            <Route path="subscription-plans" element={<SubscriptionPlans />} />
        </Route>

        {/* === User Routes === */}
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="credits" element={<MySubscription />} /> {/* Mapping Credits to Subscription/Billing */}
        <Route path="profile" element={<Profile />} /> 
        <Route path="calculator" element={<Calculator />} /> 

        {/* === Organization Routes (Legacy/Alternative) === */}
        <Route path="org">
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="users" element={<Users />} />
            <Route path="roles-permissions" element={<RolePermissions />} />
            <Route path="subscription" element={<MySubscription />} />
        </Route>



        {/* === Voice Operations Routes === */}
        <Route path="voice">
            <Route path="agents" element={<VoiceAgents />} />
            <Route path="agents/create" element={<CreateVoiceAgent />} />
            <Route path="agents/:id" element={<AgentDetails />} />
            <Route path="agents/:id/edit" element={<CreateVoiceAgent />} />
            <Route path="calls" element={<Calls />} />
            <Route path="call-logs" element={<CallLogs />} />
            <Route path="phone-numbers" element={<PhoneNumbers />} /> {/* Added this line */}
            <Route path="reports" element={<Analytics />} />
        </Route>

          <Route path="whatsapp">
            <Route path="dashboard" element={<WhatsappDashboard />} />
            <Route path="contacts" element={<WhatsappContacts />} />
            <Route path="conversation" element={<WhatsappConversations />} />
            <Route path="campaign" element={<WhatsappCampaigns />} />
        </Route>

        {/* Handle API typo "whastapp" */}
        <Route path="whastapp">
            <Route path="conversation" element={<WhatsappConversations />} />
            <Route path="dashboard" element={<WhatsappDashboard />} />
            <Route path="contacts" element={<WhatsappContacts />} />
            <Route path="campaign" element={<WhatsappCampaigns />} />
        </Route>

        <Route path="contacts" element={<WhatsappContacts />} />
        <Route path="feedbacks" element={<Feedbacks />} />

        {/* === Administration Routes === */}
        <Route path="admin">
           <Route path="settings" element={<Settings />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
