import React from 'react';
import voLogo from '../../assets/VO_img.png';

const AuthLayout = ({ children, title, subtitle, platformSettings }) => {
  const defaultName = "VoiceOps";
  // If platformSettings has a logo, use it. Otherwise use imported default.
  // Note: Parent should ensure full URL for API images if needed.
  const displayLogo = platformSettings?.logo_url || voLogo;
  const displayName = platformSettings?.platform_name || defaultName;

  return (
    <div className="min-h-screen w-full flex bg-white">
      {/* Left Panel - Branding (Desktop only) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-slate-900 flex-col justify-between p-16 text-white overflow-hidden">
        {/* Abstract Background */}
        <div className="absolute inset-0 bg-[#0f172a]">
             <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[500px] h-[500px] bg-blue-600 rounded-full blur-[100px] opacity-20"></div>
             <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-[500px] h-[500px] bg-indigo-600 rounded-full blur-[100px] opacity-20"></div>
             <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10"></div>
        </div>
        
        <div className="relative z-10 flex items-center gap-4">
             {/* Logo Image & Text */}
             <div className="h-12 w-12 rounded-xl bg-white backdrop-blur-sm p-2 flex items-center justify-center border border-white/10 shadow-lg">
                <img src={displayLogo} alt={displayName} className="w-full h-full object-contain" />
             </div>
             <span className="text-2xl font-bold tracking-tight text-white">{displayName}</span>
        </div>

        <div className="relative z-10 max-w-xl">
            <h1 className="text-4xl font-bold mb-6 leading-tight tracking-tight text-white">
                Intelligent Voice Agent Management
            </h1>
            <p className="text-slate-400 text-lg leading-relaxed">
                Experience enterprise-grade control for your conversational AI infrastructure. 
                Monitor, configure, and analyze your voice agents in real-time with our advanced dashboard.
            </p>
        </div>

        <div className="relative z-10 text-sm text-slate-500 font-medium">
            © {new Date().getFullYear()} {displayName} Enterprise
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24 bg-white">
        <div className="mx-auto w-full max-w-sm lg:max-w-md">
            
            {/* Mobile Logo */}
            <div className="mb-10 lg:hidden flex flex-col items-center gap-3">
                 <div className="h-14 w-14 rounded-xl bg-blue-600 p-3 shadow-lg shadow-blue-600/20 flex items-center justify-center">
                    <img src={displayLogo} alt={displayName} className="w-full h-full object-contain brightness-0 invert" />
                </div>
                <span className="text-2xl font-bold text-slate-900">{displayName}</span>
            </div>
            
            <div className="text-center lg:text-left mb-10">
                <h2 className="text-3xl font-bold tracking-tight text-gray-900">{title}</h2>
                <div className="mt-3 text-base text-gray-500">{subtitle}</div>
            </div>

            <div className="bg-white">
                {children}
            </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
