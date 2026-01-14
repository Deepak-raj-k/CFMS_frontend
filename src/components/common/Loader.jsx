import React from 'react';
import { Loader2 } from 'lucide-react';

const Loader = ({ className, size = 'md' }) => {
    const boxSize = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-10 w-10' : 'h-6 w-6';
    
    return (
        <div className={`flex justify-center items-center ${className || ''}`}>
            <Loader2 className={`${boxSize} animate-spin text-blue-600`} />
        </div>
    );
};

export default Loader;
