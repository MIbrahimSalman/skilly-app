import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { ArrowLeft, Flag, CheckCircle2, AlertTriangle, UserX } from 'lucide-react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { AppButton } from '../../components/ui/AppButton';
import { DrawerParamList } from '../../types/navigation';
import { ToastService } from '../../services/toast';
import { useAuth } from '../../contexts/AuthContext';
import { submitReport } from '../../services/firebase/reportService';
import { getUser } from '../../services/firebase/userService';
import { AppUser } from '../../types/models';

type NavigationProp = DrawerNavigationProp<DrawerParamList, 'ReportUser'>;
type ScreenRouteProp = RouteProp<DrawerParamList, 'ReportUser'>;

const reasons = [
  "Incomplete or abandoned exchange",
  "Inappropriate behavior or communication",
  "Fraudulent activity or scam",
  "No-show for scheduled sessions",
  "Misrepresentation of skills",
  "Harassment or bullying",
  "Other (explain in description)",
];

export function ReportUserScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ScreenRouteProp>();
  const { user } = useAuth();
  
  const [reportedUser, setReportedUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [selectedReason, setSelectedReason] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    async function fetchUser() {
      if (route.params?.userId) {
        try {
          const u = await getUser(route.params.userId);
          if (u) setReportedUser(u);
        } catch (e) {
          console.error('Failed to fetch user:', e);
        }
      }
      setIsLoading(false);
    }
    fetchUser();
  }, [route.params?.userId]);

  const handleSubmit = async () => {
    if (!reportedUser) return;

    if (!selectedReason) {
      ToastService.error('Reason required', 'Please select a reason');
      return;
    }
    if (!description || description.trim().length < 20) {
      ToastService.error('Description too short', 'Provide at least 20 characters');
      return;
    }
    if (!user?.uid) return;

    setIsSubmitting(true);
    try {
      await submitReport({
        reportedBy: user.uid,
        reportedUserId: reportedUser.uid,
        reportedUserName: reportedUser.name,
        reason: selectedReason,
        details: description,
      });
      setSubmitted(true);
      setTimeout(() => navigation.goBack(), 2500);
    } catch {
      ToastService.error('Submit failed', 'Could not submit your report. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <ScreenWrapper>
        <View className="flex-1 justify-center items-center p-8">
          <View className="w-16 h-16 bg-green-100 rounded-full items-center justify-center mb-4">
            <CheckCircle2 color="#16a34a" size={32} />
          </View>
          <Text className="text-2xl font-semibold mb-2 text-slate-900 text-center">Report Submitted</Text>
          <Text className="text-gray-600 text-center mb-4">Our team will review your report and take appropriate action within 48 hours.</Text>
          <Text className="text-sm text-gray-500 mb-2 font-mono">Report ID: #RPT-{Math.floor(Math.random() * 100000)}</Text>
        </View>
      </ScreenWrapper>
    );
  }

  if (isLoading) {
    return (
      <ScreenWrapper>
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#2563EB" />
          <Text className="text-gray-500 mt-4">Loading user details...</Text>
        </View>
      </ScreenWrapper>
    );
  }

  if (!reportedUser) {
    return (
      <ScreenWrapper>
        <View className="flex-row items-center p-6 border-b border-gray-200">
          <TouchableOpacity onPress={() => navigation.goBack()} className="mr-3">
            <ArrowLeft color="#4b5563" size={24} />
          </TouchableOpacity>
          <Text className="text-xl font-semibold text-slate-900">Report User</Text>
        </View>
        <View className="flex-1 justify-center items-center p-8">
          <View className="w-16 h-16 bg-gray-100 rounded-full items-center justify-center mb-4">
            <UserX color="#9ca3af" size={32} />
          </View>
          <Text className="text-lg font-semibold text-slate-900 mb-2">No User Selected</Text>
          <Text className="text-gray-500 text-center mb-6">
            To report a user, please go to their profile or your chat and select the "Report" option.
          </Text>
          <AppButton title="Go Back" onPress={() => navigation.goBack()} />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center mb-6">
          <TouchableOpacity onPress={() => navigation.goBack()} className="mr-3">
            <ArrowLeft color="#4b5563" size={24} />
          </TouchableOpacity>
          <Text className="text-2xl font-semibold text-slate-900">Report User</Text>
        </View>

        <View className="bg-white rounded-xl border border-gray-200 p-6">
          <View className="flex-row items-center gap-3 mb-6">
            <View className="w-12 h-12 bg-red-100 rounded-full items-center justify-center">
              <Flag color="#dc2626" size={24} />
            </View>
            <View>
              <Text className="text-xl font-semibold text-slate-900">Reporting User</Text>
              <Text className="text-gray-600">{reportedUser.name}</Text>
            </View>
          </View>

          <View className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <View className="flex-row items-start gap-2">
              <AlertTriangle color="#ca8a04" size={20} className="mt-0.5" />
              <View className="flex-1">
                <Text className="font-medium text-yellow-800 mb-1">Important Information</Text>
                <Text className="text-sm text-yellow-800">• Reports are reviewed within 48 hours</Text>
                <Text className="text-sm text-yellow-800">• False reports may result in action against your account</Text>
                <Text className="text-sm text-yellow-800">• All reports are kept confidential</Text>
              </View>
            </View>
          </View>

          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-700 mb-3">Reason for Report *</Text>
            <View className="space-y-2">
              {reasons.map((reason) => (
                <TouchableOpacity
                  key={reason}
                  onPress={() => setSelectedReason(reason)}
                  className="flex-row items-center gap-3 p-3 border border-gray-200 rounded-lg mb-2 bg-gray-50"
                >
                  <View className={`w-4 h-4 rounded-full border flex items-center justify-center ${selectedReason === reason ? 'border-blue-600 bg-white' : 'border-gray-400'}`}>
                    {selectedReason === reason && <View className="w-2 h-2 rounded-full bg-blue-600" />}
                  </View>
                  <Text className="text-sm text-gray-700 flex-1">{reason}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-700 mb-2">Detailed Description *</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={6}
              maxLength={1000}
              placeholder="Please provide as much detail as possible about the incident..."
              className="w-full border border-gray-300 rounded-lg p-4 text-gray-900 bg-white"
              style={{ minHeight: 120, textAlignVertical: 'top' }}
            />
            <View className="flex-row justify-between mt-2">
              <Text className="text-xs text-gray-500">Min 20, Max 1000 characters</Text>
              <Text className="text-xs text-gray-500">{description.length}/1000</Text>
            </View>
          </View>

          <View className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <Text className="text-sm text-red-800">
              <Text className="font-bold">Warning:</Text> Submitting false reports is a violation of our terms of service and may result in suspension.
            </Text>
          </View>

          <View className="flex-row gap-3">
            <AppButton title="Cancel" variant="secondary" onPress={() => navigation.goBack()} disabled={isSubmitting} className="flex-1" />
            <AppButton title={isSubmitting ? "Submitting..." : "Submit Report"} onPress={handleSubmit} loading={isSubmitting} disabled={!selectedReason || description.length < 20} className="flex-1 bg-red-600" />
          </View>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}
