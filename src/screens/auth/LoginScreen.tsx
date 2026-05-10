import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Eye, EyeOff, AlertCircle } from 'lucide-react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { AppInput } from '../../components/ui/AppInput';
import { AppButton } from '../../components/ui/AppButton';
import { AuthStackParamList } from '../../types/navigation';
import { useAuth } from '../../contexts/AuthContext';

type NavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Login'>;

export function LoginScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({ email: '', password: '' });
  
  const [isLoading, setIsLoading] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockTimeRemaining, setLockTimeRemaining] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLocked && lockTimeRemaining > 0) {
      interval = setInterval(() => {
        setLockTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsLocked(false);
            setFailedAttempts(0);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isLocked, lockTimeRemaining]);

  const validateEmail = (value: string) => {
    if (!value) return "Email address is required";
    if (!value.includes("@") || !value.includes(".")) return "Please enter a valid email address";
    return "";
  };

  const validatePassword = (value: string) => {
    if (!value) return "Password is required";
    return "";
  };

  const handleSubmit = async () => {
    setError('');
    setFieldErrors({ email: '', password: '' });

    if (isLocked) {
      setError(`Account is locked. Please try again in ${lockTimeRemaining} seconds.`);
      return;
    }

    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);

    if (emailError || passwordError) {
      setFieldErrors({ email: emailError, password: passwordError });
      return;
    }

    setIsLoading(true);

    try {
      const isValidCredentials = email === "demo@skilly.com" && password === "Demo123";

      if (!isValidCredentials) {
        const newFailedAttempts = failedAttempts + 1;
        setFailedAttempts(newFailedAttempts);

        if (newFailedAttempts >= 5) {
          setIsLocked(true);
          setLockTimeRemaining(900);
          setError("Account locked for 15 minutes due to too many failed attempts.");
        } else {
          setError(`Incorrect email or password. ${5 - newFailedAttempts} attempt(s) remaining.`);
        }
      } else {
        await signIn(email, password);
      }
    } catch (err) {
      setError("An error occurred during login.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenWrapper scroll>
      <LinearGradient 
        colors={['#eff6ff', '#ffffff', '#faf5ff']} // blue-50, white, purple-50
        className="flex-1 px-6 justify-center py-12"
      >
        {/* Auth Layout Header */}
        <View className="items-center mb-8">
          <Image 
            source={require('../../../assets/images/icon.png')} 
            className="w-24 h-24 mb-4 rounded-3xl"
            resizeMode="contain"
          />
          <Text className="text-4xl font-bold text-blue-600 mb-2">Skilly</Text>
          <Text className="text-gray-600">Exchange skills, grow together</Text>
        </View>

        {/* Login Form */}
        <View className="bg-white rounded-3xl p-8 shadow-lg shadow-black/5 border border-gray-100">
          <Text className="text-2xl font-semibold mb-6 text-slate-900">Welcome back</Text>

          <View className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 mb-6">
            <Text className="text-sm text-blue-800">
              <Text className="font-bold">Demo Credentials:</Text> email: demo@skilly.com | password: Demo123
            </Text>
          </View>

          {error ? (
            <View className="flex-row items-start gap-3 bg-red-50 border-2 border-red-300 px-4 py-3 rounded-xl mb-4">
              <AlertCircle color="#b91c1c" size={20} className="mt-0.5" />
              <View className="flex-1">
                <Text className="font-bold text-red-900">Login Failed</Text>
                <Text className="text-sm text-red-900 mt-1">{error}</Text>
                {!isLocked && (
                  <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
                    <Text className="text-sm underline text-red-900 mt-2 font-medium">
                      Forgot your password? Reset it here
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ) : null}

          {failedAttempts >= 3 && !isLocked && (
            <View className="flex-row items-start gap-3 bg-yellow-50 border-2 border-yellow-300 px-4 py-3 rounded-xl mb-4">
              <AlertCircle color="#a16207" size={20} className="mt-0.5" />
              <View className="flex-1">
                <Text className="font-bold text-yellow-900">Warning: Multiple Failed Attempts</Text>
                <Text className="text-sm text-yellow-900 mt-1">
                  Your account will be locked for 15 minutes after 5 failed login attempts
                </Text>
                <Text className="text-sm text-yellow-900 mt-1">
                  Attempts remaining: <Text className="font-bold">{5 - failedAttempts}</Text>
                </Text>
              </View>
            </View>
          )}

          <AppInput
            label="Email address *"
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={(val) => {
              setEmail(val);
              setError('');
              setFieldErrors(prev => ({ ...prev, email: '' }));
            }}
            error={fieldErrors.email}
            editable={!isLoading && !isLocked}
          />

          <AppInput
            label="Password *"
            placeholder="Enter your password"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={(val) => {
              setPassword(val);
              setError('');
              setFieldErrors(prev => ({ ...prev, password: '' }));
            }}
            error={fieldErrors.password}
            editable={!isLoading && !isLocked}
            rightIcon={showPassword ? <EyeOff color="#6b7280" size={20} /> : <Eye color="#6b7280" size={20} />}
            onRightIconPress={() => setShowPassword(!showPassword)}
          />

          <View className="flex-row justify-between items-center mb-6 mt-2">
            <View className="flex-row items-center">
              {/* React Native lacks a native checkbox without external lib, so we mock it with an empty square or use switch */}
              <View className="w-4 h-4 border border-gray-300 rounded mr-2" />
              <Text className="text-sm text-gray-600">Remember me</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
              <Text className="text-sm text-blue-600 font-medium">Forgot password?</Text>
            </TouchableOpacity>
          </View>

          <AppButton
            title={isLocked ? `Account Locked (${Math.floor(lockTimeRemaining / 60)}:${(lockTimeRemaining % 60).toString().padStart(2, '0')})` : "Sign In"}
            onPress={handleSubmit}
            loading={isLoading}
            disabled={isLocked}
            className="mb-6"
          />

          {isLoading && (
            <View className="items-center mb-2">
              <Text className="text-sm text-gray-600">Verifying your credentials...</Text>
            </View>
          )}
        </View>

        <View className="mt-8 flex-row justify-center items-center">
          <Text className="text-gray-600">Don't have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text className="text-blue-600 font-medium text-base">Create account</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </ScreenWrapper>
  );
}
