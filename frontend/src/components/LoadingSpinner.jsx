import { Leaf } from 'lucide-react';

export default function LoadingSpinner({ 
  size = 'md', 
  className = '', 
  variant = 'default',
  label = 'Loading...',
  fullScreen = false
}) {
  const sizeMap = { 
    sm: 'w-4 h-4', 
    md: 'w-8 h-8', 
    lg: 'w-12 h-12', 
    xl: 'w-16 h-16' 
  };

  const borderSizeMap = {
    sm: 'border-2',
    md: 'border-3',
    lg: 'border-4',
    xl: 'border-4'
  };

  const variantStyles = {
    default: 'border-[#006633] border-t-transparent',
    light: 'border-white border-t-transparent',
    dark: 'border-gray-300 border-t-[#006633]',
    gradient: 'border-transparent bg-gradient-to-r from-[#006633] to-[#004d26]',
    pulse: 'bg-[#006633]'
  };

  const renderSpinner = () => {
    if (variant === 'gradient') {
      return (
        <div className={`relative ${sizeMap[size]} ${className}`}>
          <div className={`absolute inset-0 rounded-full animate-spin border-4 border-t-transparent border-[#006633]`}></div>
          <div className={`absolute inset-0 rounded-full animate-spin border-4 border-r-transparent border-[#004d26] animation-delay-500`}></div>
          <div className={`absolute inset-1 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center`}>
            <Leaf size={size === 'sm' ? 8 : size === 'md' ? 14 : size === 'lg' ? 20 : 24} className="text-[#006633] animate-pulse" />
          </div>
        </div>
      );
    }

    if (variant === 'pulse') {
      return (
        <div className={`relative ${sizeMap[size]} ${className}`}>
          <div className={`absolute inset-0 rounded-full bg-[#006633] animate-ping opacity-75`}></div>
          <div className={`absolute inset-0 rounded-full bg-[#006633] animate-pulse flex items-center justify-center`}>
            <Leaf size={size === 'sm' ? 8 : size === 'md' ? 14 : size === 'lg' ? 20 : 24} className="text-white" />
          </div>
        </div>
      );
    }

    return (
      <div className={`relative ${sizeMap[size]} ${className}`}>
        <div className={`absolute inset-0 rounded-full ${borderSizeMap[size]} ${variantStyles[variant]} animate-spin`}></div>
        <div className={`absolute inset-0 rounded-full border-2 border-transparent border-t-[#006633] animate-spin animation-delay-500`} style={{ animationDuration: '1.2s' }}></div>
      </div>
    );
  };

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center animate-fadeIn">
        <div className="bg-white rounded-3xl p-8 shadow-2xl border border-[#006633]/20 flex flex-col items-center gap-4 animate-scaleIn max-w-sm w-full mx-4">
          <div className="flex items-center justify-center">
            {renderSpinner()}
          </div>
          {label && (
            <div className="text-center">
              <p className="font-semibold text-gray-800">{label}</p>
              <p className="text-xs text-gray-400 mt-1">Please wait while we process your request</p>
            </div>
          )}
          <div className="w-16 h-1 bg-[#006633]/10 rounded-full overflow-hidden">
            <div className="h-full bg-[#006633] rounded-full animate-progress"></div>
          </div>
          <p className="text-[10px] text-gray-300 flex items-center gap-1">
            <Leaf size={10} className="text-[#006633]" />
            <span className="text-[#006633] font-medium">Green House Burger</span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div className="flex items-center justify-center">
        {renderSpinner()}
      </div>
      {label && variant !== 'gradient' && variant !== 'pulse' && (
        <p className={`mt-3 text-sm ${variant === 'light' ? 'text-white' : 'text-gray-500'} font-medium animate-pulse`}>
          {label}
        </p>
      )}
    </div>
  );
}