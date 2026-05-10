import { View, Text } from 'react-native';

type AvatarProps = {
  initials: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  colors?: string[]; // E.g. ['from-blue-400', 'to-purple-500']
  className?: string;
};

export function Avatar({ initials, size = 'md', className = '' }: AvatarProps) {
  // Since linear gradient is slightly complex without the exact CSS classes working native, 
  // we will use a fallback view for now. Real linear gradient to be added with expo-linear-gradient soon.
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-24 h-24',
  };

  const textSizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
    xl: 'text-2xl',
  };

  return (
    <View className={`${sizes[size]} bg-blue-500 rounded-full items-center justify-center ${className}`}>
      <Text className={`text-white font-bold ${textSizes[size]}`}>{initials}</Text>
    </View>
  );
}
