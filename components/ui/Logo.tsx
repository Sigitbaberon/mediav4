
import React from 'react';

interface LogoProps {
    className?: string;
}

const Logo: React.FC<LogoProps> = ({ className = '' }) => {
    return (
        <div className={`text-2xl font-bold text-white ${className}`}>
            <span className="text-primary-400">Raxnet</span>
            <span>Media</span>
        </div>
    );
};

export default Logo;
