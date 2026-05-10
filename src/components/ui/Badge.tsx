import { View, Text } from 'react-native';

type BadgeProps = {
  count?: number;
  className?: string;
};

export function Badge({ count, className = '' }: BadgeProps) {
  if (!count) return null;
  
  return (
    <View className={`absolute -top-1 -right-1 bg-red-500 rounded-full min-w-[20px] h-[20px] items-center justify-center px-1 border-2 border-white ${className}`}>
      <Text className="text-white text-[10px] font-bold">
        {count > 99 ? '99+' : count}
      </Text>
    </View>
  );
}
