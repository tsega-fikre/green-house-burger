import { 
  Clock, 
  CheckCircle, 
  ChefHat, 
  Truck, 
  Package, 
  AlertCircle,
  XCircle,
  Utensils,
  User,
  CreditCard,
  Timer,
  Coffee,
  Leaf
} from 'lucide-react';

export default function StatusBadge({ 
  status, 
  size = 'default',
  showIcon = true,
  className = '',
  variant = 'default'
}) {
  // Status configurations
  const STATUS_CONFIG = {
    // Order statuses
    PENDING: {
      label: 'Pending',
      icon: Clock,
      color: 'from-yellow-400 to-amber-500',
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-700',
      borderColor: 'border-yellow-200',
      badgeColor: 'bg-yellow-100 text-yellow-800',
      pulse: true
    },
    WAITING_FOR_PAYMENT_VERIFICATION: {
      label: 'Waiting Payment',
      icon: CreditCard,
      color: 'from-orange-400 to-orange-500',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-700',
      borderColor: 'border-orange-200',
      badgeColor: 'bg-orange-100 text-orange-800',
      pulse: true
    },
    ACCEPTED: {
      label: 'Accepted',
      icon: CheckCircle,
      color: 'from-blue-400 to-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      borderColor: 'border-blue-200',
      badgeColor: 'bg-blue-100 text-blue-800'
    },
    CONFIRMED: {
      label: 'Confirmed',
      icon: CheckCircle,
      color: 'from-purple-400 to-purple-500',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700',
      borderColor: 'border-purple-200',
      badgeColor: 'bg-purple-100 text-purple-800'
    },
    PREPARING: {
      label: 'Preparing',
      icon: ChefHat,
      color: 'from-orange-400 to-orange-500',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-700',
      borderColor: 'border-orange-200',
      badgeColor: 'bg-orange-100 text-orange-800',
      pulse: true
    },
    READY: {
      label: 'Ready',
      icon: Package,
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700',
      borderColor: 'border-green-200',
      badgeColor: 'bg-green-100 text-green-800',
      pulse: true
    },
    OUT_FOR_DELIVERY: {
      label: 'Out for Delivery',
      icon: Truck,
      color: 'from-blue-500 to-indigo-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      borderColor: 'border-blue-200',
      badgeColor: 'bg-blue-100 text-blue-800',
      pulse: true
    },
    DELIVERED: {
      label: 'Delivered',
      icon: CheckCircle,
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700',
      borderColor: 'border-green-200',
      badgeColor: 'bg-green-100 text-green-800'
    },
    COMPLETED: {
      label: 'Completed',
      icon: CheckCircle,
      color: 'from-[#006633] to-[#004d26]',
      bgColor: 'bg-[#f0f5f0]',
      textColor: 'text-[#006633]',
      borderColor: 'border-[#006633]/20',
      badgeColor: 'bg-[#006633] text-white'
    },
    CANCELLED: {
      label: 'Cancelled',
      icon: XCircle,
      color: 'from-red-400 to-red-500',
      bgColor: 'bg-red-50',
      textColor: 'text-red-700',
      borderColor: 'border-red-200',
      badgeColor: 'bg-red-100 text-red-800'
    },

    // Table statuses
    AVAILABLE: {
      label: 'Available',
      icon: CheckCircle,
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700',
      borderColor: 'border-green-200',
      badgeColor: 'bg-green-100 text-green-800'
    },
    OCCUPIED: {
      label: 'Occupied',
      icon: User,
      color: 'from-orange-400 to-orange-500',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-700',
      borderColor: 'border-orange-200',
      badgeColor: 'bg-orange-100 text-orange-800',
      pulse: true
    },

    // Payment statuses
    PAID: {
      label: 'Paid',
      icon: CreditCard,
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700',
      borderColor: 'border-green-200',
      badgeColor: 'bg-green-100 text-green-800'
    },
    UNPAID: {
      label: 'Unpaid',
      icon: AlertCircle,
      color: 'from-red-400 to-red-500',
      bgColor: 'bg-red-50',
      textColor: 'text-red-700',
      borderColor: 'border-red-200',
      badgeColor: 'bg-red-100 text-red-800',
      pulse: true
    },

    // User/Staff statuses
    ACTIVE: {
      label: 'Active',
      icon: CheckCircle,
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700',
      borderColor: 'border-green-200',
      badgeColor: 'bg-green-100 text-green-800'
    },
    INACTIVE: {
      label: 'Inactive',
      icon: XCircle,
      color: 'from-gray-400 to-gray-500',
      bgColor: 'bg-gray-50',
      textColor: 'text-gray-700',
      borderColor: 'border-gray-200',
      badgeColor: 'bg-gray-100 text-gray-800'
    }
  };

  // Get config or fallback
  const config = STATUS_CONFIG[status] || {
    label: status || 'Unknown',
    icon: AlertCircle,
    color: 'from-gray-400 to-gray-500',
    bgColor: 'bg-gray-50',
    textColor: 'text-gray-700',
    borderColor: 'border-gray-200',
    badgeColor: 'bg-gray-100 text-gray-800'
  };

  const Icon = config.icon;
  const sizeMap = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    default: 'text-sm px-2.5 py-1 gap-1.5',
    lg: 'text-base px-3 py-1.5 gap-2'
  };

  const iconSizeMap = {
    sm: 12,
    default: 14,
    lg: 18
  };

  // Variant styles
  const variantStyles = {
    default: `${config.bgColor} ${config.textColor} border ${config.borderColor}`,
    solid: `${config.badgeColor} shadow-lg shadow-${config.color.split(' ')[1]}/20`,
    outline: `bg-transparent border-2 ${config.textColor} ${config.borderColor}`,
    minimal: `bg-transparent ${config.textColor}`
  };

  // Badge variants
  if (variant === 'pill') {
    return (
      <div className={`
        inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold
        ${config.badgeColor}
        ${config.pulse ? 'animate-pulse' : ''}
        ${className}
      `}>
        {showIcon && <Icon size={12} />}
        <span>{config.label}</span>
      </div>
    );
  }

  if (variant === 'dot') {
    return (
      <div className={`
        inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-semibold
        ${config.bgColor} ${config.textColor}
        ${className}
      `}>
        <span className={`
          w-2 h-2 rounded-full
          ${config.pulse ? 'animate-pulse' : ''}
          ${status === 'AVAILABLE' || status === 'ACTIVE' || status === 'PAID' || status === 'READY' || status === 'DELIVERED' || status === 'COMPLETED' 
            ? 'bg-green-500' 
            : status === 'PENDING' || status === 'PREPARING' || status === 'OUT_FOR_DELIVERY' || status === 'OCCUPIED'
            ? 'bg-yellow-500'
            : 'bg-gray-400'
          }
        `}></span>
        <span>{config.label}</span>
      </div>
    );
  }

  if (variant === 'badge') {
    return (
      <div className={`
        inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold
        ${config.badgeColor}
        ${config.pulse ? 'animate-pulse' : ''}
        ${className}
      `}>
        {showIcon && <Icon size={12} />}
        <span>{config.label}</span>
      </div>
    );
  }

  // Default variant
  return (
    <div className={`
      inline-flex items-center gap-1.5 rounded-full font-semibold transition-all duration-200
      ${sizeMap[size]}
      ${variantStyles[variant]}
      ${config.pulse ? 'animate-pulse' : ''}
      hover:scale-105
      ${className}
    `}>
      {showIcon && <Icon size={iconSizeMap[size]} className="flex-shrink-0" />}
      <span>{config.label}</span>
      {variant === 'default' && config.pulse && (
        <span className="w-1.5 h-1.5 rounded-full bg-current animate-ping opacity-75"></span>
      )}
    </div>
  );
}