import { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { CheckCircle2, ArrowLeft } from 'lucide-react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { AppInput } from '../../components/ui/AppInput';
import { AppButton } from '../../components/ui/AppButton';
import { AuthStackParamList } from '../../types/navigation';
import { ToastService } from '../../services/toast';
import { firebaseSendPasswordReset, getAuthErrorMessage } from '../../services/firebase/authService';

type NavigationProp = NativeStackNavigationProp<AuthStackParamList, 'ForgotPassword'>;

export function ForgotPasswordScreen() {
  const navigation = useNavigation<NavigationProp>();

  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState('');

  const validateEmail = (value: string) => {
    if (!value) return "Email address is required";
    if (!value.includes("@") || !value.includes(".")) return "Please enter a valid email address";
    return "";
  };

  const handleSubmit = async () => {
    const emailError = validateEmail(email);
    if (emailError) {
      setError(emailError);
      return;
    }

    setIsLoading(true);
    try {
      await firebaseSendPasswordReset(email);
      setShowSuccess(true);
      ToastService.success('Reset link sent', 'Check your inbox');
    } catch (err: any) {
      const errorCode = err?.code ?? '';
      setError(getAuthErrorMessage(errorCode));
    } finally {
      setIsLoading(false);
    }
  };

  if (showSuccess) {
    return (
      <ScreenWrapper className="px-6 justify-center items-center">
        <View className="bg-white rounded-2xl p-8 w-full items-center shadow-sm border border-gray-100">
          <View className="w-16 h-16 bg-green-100 rounded-full items-center justify-center mb-4">
            <CheckCircle2 color="#16a34a" size={32} />
          </View>
          <Text className="text-2xl font-semibold mb-2 text-center text-slate-900">Check your email</Text>
          <Text className="text-gray-600 mb-6 text-center">
            We've sent a password reset link to {email}
          </Text>
          <AppButton
            title="Back to Login"
            onPress={() => navigation.navigate('Login')}
            className="w-full"
          />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper className="px-6 py-8">
      <TouchableOpacity onPress={() => navigation.goBack()} className="mb-6 flex-row items-center">
        <ArrowLeft color="#64748b" size={24} />
      </TouchableOpacity>

      <View className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <Text className="text-2xl font-semibold mb-2 text-slate-900">Reset your password</Text>
        <Text className="text-gray-600 mb-6">
          Enter your email address and we'll send you a link to reset your password.
        </Text>

        <AppInput
          label="Email address"
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={(val) => {
            setEmail(val);
            setError('');
          }}
          error={error}
          editable={!isLoading}
        />

        <AppButton
          title="Send Reset Link"
          onPress={handleSubmit}
          loading={isLoading}
          disabled={!email || isLoading}
          className="mt-2"
        />
      </View>
    </ScreenWrapper>
  );
}
