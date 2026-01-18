import React from 'react';
import { PageHeader } from '../ui/PageHeader';

const PageContainer = ({ children, title, subtitle, action, actions, className }) => {
  return (
    <div className={`p-6 md:p-8 max-w-[1600px] mx-auto w-full animate-in fade-in slide-in-from-bottom-2 duration-500 ${className || ''}`}>
      {(title || subtitle || action || actions) && (
        <PageHeader 
            title={title} 
            description={subtitle} 
            actions={actions || action} 
        />
      )}
      <div className="space-y-6">
        {children}
      </div>
    </div>
  );
};

export default PageContainer;
