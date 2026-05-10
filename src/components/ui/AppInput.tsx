import { View, Text, TextInput, TextInputProps, TouchableOpacity } from 'react-native';
import { ReactNode } from 'react';

type AppInputProps = TextInputProps & {
  label?: string;
  error?: string;
  className?: string;
  rightIcon?: ReactNode;
  onRightIconPress?: () => void;
};

export function AppInput({ label, error, className = '', rightIcon, onRightIconPress, ...props }: AppInputProps) {
  return (
    <View className={`w-full mb-4 ${className}`}>
      {label && (
        <Text className="text-sm font-medium text-gray-700 mb-1">
          {label}
        </Text>
      )}
      <View className="relative">
        <TextInput
          className={`w-full px-4 py-3 border rounded-lg bg-white ${
            error ? 'border-red-500 focus:border-red-500' : 'border-gray-300 focus:border-blue-500'
          } focus:bg-blue-50/10 text-gray-900 ${rightIcon ? 'pr-12' : ''}`}
          placeholderTextColor="#9ca3af"
          {...props}
        />
        {rightIcon && (
          <TouchableOpacity
            onPress={onRightIconPress}
            className="absolute right-3 top-1/2 -translate-y-3 items-center justify-center"
            disabled={!onRightIconPress}
          >
            {rightIcon}
          </TouchableOpacity>
        )}
      </View>
      {error && (
        <Text className="text-sm text-red-500 mt-1">{error}</Text>
      )}
    </View>
  );
}
