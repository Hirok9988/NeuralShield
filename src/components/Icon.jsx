import React from 'react';

/**
 * Helper component for rendering icons with consistent color and sizing
 */
const Icon = ({ icon: IconComponent, className = "h-5 w-5", glowColor = "" }) => {
    return (
        <div className={`relative flex items-center justify-center ${className}`}>
            {glowColor && (
                <div
                    className="absolute inset-0 blur-md opacity-50"
                    style={{ backgroundColor: glowColor }}
                />
            )}
            <IconComponent className="relative z-10" />
        </div>
    );
};

export default Icon;
