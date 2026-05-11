import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Eye, EyeOff, Check, X, CheckCircle2, Save } from 'lucide-react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { AppInput } from '../../components/ui/AppInput';
import { AppButton } from '../../components/ui/AppButton';
import { AuthStackParamList } from '../../types/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { ToastService } from '../../services/toast';
import { getAuthErrorMessage } from '../../services/firebase/authService';

type NavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Register'>;

const PROGRESS_KEY = '@skilly_registration_progress';

export function RegisterScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { signUp } = useAuth();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [hasSavedProgress, setHasSavedProgress] = useState(false);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      const saved = await AsyncStorage.getItem(PROGRESS_KEY);
      if (saved) {
        setFormData(JSON.parse(saved));
        setHasSavedProgress(true);
        ToastService.success("Welcome back!", "Your registration progress has been restored");
      }
    } catch (e) {
      // Ignore
    }
  };

  const passwordRequirements = [
    { label: "At least 8 characters", met: formData.password.length >= 8 },
    { label: "One uppercase letter (A-Z)", met: /[A-Z]/.test(formData.password) },
    { label: "One number (0-9)", met: /[0-9]/.test(formData.password) },
  ];

  const allRequirementsMet = passwordRequirements.every((req) => req.met);
  const isEmailValid = formData.email.includes("@") && formData.email.includes(".");
  const isUsernameValid = formData.username.length >= 3;
  const passwordsMatch = formData.password === formData.confirmPassword && formData.confirmPassword !== "";

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.username) newErrors.username = "Username is required";
    else if (formData.username.length < 3) newErrors.username = "Username must be at least 3 characters";

    if (!formData.email) newErrors.email = "Email is required";
    else if (!formData.email.includes("@") || !formData.email.includes(".")) newErrors.email = "Please enter a valid email address";

    if (!formData.password) newErrors.password = "Password is required";
    else if (!allRequirementsMet) newErrors.password = "Password does not meet all requirements";

    if (!formData.confirmPassword) newErrors.confirmPassword = "Please confirm your password";
    else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = "Passwords do not match";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveAndExit = async () => {
    if (!formData.username && !formData.email && !formData.password) {
      ToastService.error("Nothing to save", "Fill in some fields before saving your progress");
      return;
    }

    try {
      await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(formData));
      ToastService.success("Progress saved!", "You can resume registration anytime");
      setTimeout(() => navigation.navigate("Login"), 1000);
    } catch (e) {
      ToastService.error("Failed to save progress");
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsLoading(true);

    try {
      await signUp({ email: formData.email, username: formData.username, password: formData.password });
      await AsyncStorage.removeItem(PROGRESS_KEY);
      setShowSuccess(true);
    } catch (err: any) {
      const errorCode = err?.code ?? '';
      ToastService.error('Registration failed', getAuthErrorMessage(errorCode));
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
          <Text className="text-2xl font-semibold mb-2 text-center text-slate-900">Account created successfully!</Text>
          <Text className="text-gray-600 mb-4 text-center">
            A confirmation email has been sent to {formData.email}
          </Text>
          <Text className="text-sm text-gray-500">Redirecting...</Text>
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper scroll className="px-6 py-8">
      <View className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
        <Text className="text-2xl font-semibold mb-6 text-slate-900">Create your account</Text>

        {hasSavedProgress && (
          <View className="bg-green-50 border border-green-200 rounded-lg px-4 py-3 mb-4">
            <Text className="text-sm text-green-800 font-medium">
              ✓ Your progress has been restored! Continue where you left off.
            </Text>
          </View>
        )}

        <View className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 mb-6">
          <Text className="text-sm text-blue-800 font-medium mb-2">Account Requirements:</Text>
          <Text className="text-xs text-blue-700 mb-1">• Username: At least 3 characters</Text>
          <Text className="text-xs text-blue-700 mb-1">• Email: Valid email address</Text>
          <Text className="text-xs text-blue-700">• Password: 8+ characters with uppercase and number</Text>
        </View>

        <AppInput
          label="Username *"
          placeholder="Choose a username"
          autoCapitalize="none"
          value={formData.username}
          onChangeText={(val) => handleChange("username", val)}
          error={errors.username}
          editable={!isLoading}
        />
        {formData.username.length > 0 && isUsernameValid && !errors.username && (
          <Text className="text-sm text-green-700 font-medium mt-[-12px] mb-4">✓ Username is valid</Text>
        )}

        <AppInput
          label="Email address *"
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={formData.email}
          onChangeText={(val) => handleChange("email", val)}
          error={errors.email}
          editable={!isLoading}
        />
        {formData.email.length > 0 && isEmailValid && !errors.email && (
          <Text className="text-sm text-green-700 font-medium mt-[-12px] mb-4">✓ Email format is valid</Text>
        )}

        <AppInput
          label="Password *"
          placeholder="Create a strong password"
          secureTextEntry={!showPassword}
          value={formData.password}
          onChangeText={(val) => handleChange("password", val)}
          error={errors.password}
          editable={!isLoading}
          rightIcon={showPassword ? <EyeOff color="#6b7280" size={20} /> : <Eye color="#6b7280" size={20} />}
          onRightIconPress={() => setShowPassword(!showPassword)}
        />

        <View className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-6">
          <Text className="text-xs font-semibold text-gray-700 mb-2">Password Requirements:</Text>
          {passwordRequirements.map((req, index) => (
            <View key={index} className="flex-row items-center gap-2 mb-1.5">
              <View className={`w-5 h-5 rounded-full items-center justify-center ${req.met ? "bg-green-500" : "bg-gray-300"}`}>
                {req.met ? <Check color="white" size={12} /> : <X color="#6b7280" size={12} />}
              </View>
              <Text className={`text-sm font-medium ${req.met ? "text-green-700" : "text-gray-600"}`}>
                {req.label}
              </Text>
            </View>
          ))}
        </View>

        <AppInput
          label="Confirm password *"
          placeholder="Re-enter your password"
          secureTextEntry={!showConfirmPassword}
          value={formData.confirmPassword}
          onChangeText={(val) => handleChange("confirmPassword", val)}
          error={errors.confirmPassword}
          editable={!isLoading}
          rightIcon={showConfirmPassword ? <EyeOff color="#6b7280" size={20} /> : <Eye color="#6b7280" size={20} />}
          onRightIconPress={() => setShowConfirmPassword(!showConfirmPassword)}
        />
        {passwordsMatch && (
          <View className="flex-row items-center gap-1 mt-[-12px] mb-4">
            <View className="w-5 h-5 bg-green-500 rounded-full items-center justify-center">
              <Check color="white" size={12} />
            </View>
            <Text className="text-sm text-green-700 font-bold">Passwords match perfectly!</Text>
          </View>
        )}

        <View className="flex-row gap-3 mb-4">
          <AppButton
            title="Save & Exit"
            variant="secondary"
            onPress={handleSaveAndExit}
            disabled={isLoading}
            className="flex-1"
          />
          <AppButton
            title="Create Account"
            onPress={handleSubmit}
            loading={isLoading}
            disabled={isLoading || !formData.username || !formData.email || !formData.password || !formData.confirmPassword || !allRequirementsMet || !passwordsMatch}
            className="flex-1"
          />
        </View>

        <View className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 mb-6">
          <Text className="text-xs text-gray-600">
            💡 <Text className="font-bold">Tip:</Text> Click "Save & Exit" to save your progress and complete registration later
          </Text>
        </View>

        <View className="flex-row justify-center items-center">
          <Text className="text-gray-600">Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text className="text-blue-600 font-medium">Sign in</Text>
          </TouchableOpacity>
        </View>

      </View>
    </ScreenWrapper>
  );
}
