import { TouchableOpacity, TouchableOpacityProps, Text, ActivityIndicator } from 'react-native';

type AppButtonProps = TouchableOpacityProps & {
  title?: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  className?: string;
  textClassName?: string;
};

export function AppButton({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  textClassName = '',
  children,
  disabled,
  ...props
}: AppButtonProps) {
  const baseClasses = 'flex flex-row items-center justify-center rounded-lg';
  
  const variants = {
    primary: 'bg-blue-600 active:bg-blue-700',
    secondary: 'bg-gray-100 active:bg-gray-200 border border-gray-200',
    ghost: 'bg-transparent active:bg-gray-100',
    danger: 'bg-red-50 text-red-600 border border-red-200 active:bg-red-100',
  };

  const sizes = {
    sm: 'py-2 px-4',
    md: 'py-3 px-6',
    lg: 'py-4 px-8',
  };

  const textColors = {
    primary: 'text-white',
    secondary: 'text-gray-900',
    ghost: 'text-blue-600',
    danger: 'text-red-600',
  };

  const disabledClasses = disabled || loading ? 'opacity-50' : '';

  return (
    <TouchableOpacity
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${disabledClasses} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? 'white' : '#2563EB'} />
      ) : children ? (
        children
      ) : (
        <Text className={`font-semibold ${textColors[variant]} ${textClassName}`}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}
