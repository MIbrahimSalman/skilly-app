import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, Switch, TextInput, Linking } from 'react-native';
import {
  Bell, Lock, Globe, ChevronRight, Trash2, AlertTriangle,
  Type, Languages, ArrowLeft, Eye, EyeOff, UserX, Shield,
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { deleteUser } from 'firebase/auth';
import { doc, updateDoc, deleteDoc, getDoc } from 'firebase/firestore';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { AppButton } from '../../components/ui/AppButton';
import { ToastService } from '../../services/toast';
import { useAuth } from '../../contexts/AuthContext';
import { auth, db } from '../../services/firebase';
import { firebaseSendPasswordReset } from '../../services/firebase/authService';

export function SettingsScreen() {
  const navigation = useNavigation<any>();
  const { user, firebaseUser, signOut } = useAuth();

  // ── Notification toggles (cosmetic — persisted only in state) ────────────
  const [notifications, setNotifications] = useState({
    matchRequests: true,
    newMessages: true,
    sessionReminders: true,
    contentUploaded: true,
    ratings: true,
  });

  // ── Profile Visibility ──────────────────────────────────────────────────
  const [profileVisibility, setProfileVisibility] = useState<'public' | 'connections-only'>('public');
  const [savingVisibility, setSavingVisibility] = useState(false);

  // ── Blocked Users ────────────────────────────────────────────────────────
  const [blockedUsers, setBlockedUsers] = useState<string[]>([]);
  const [showBlockedModal, setShowBlockedModal] = useState(false);
  const [unblockingId, setUnblockingId] = useState<string | null>(null);

  // ── Delete Account ───────────────────────────────────────────────────────
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // ── Password Reset ───────────────────────────────────────────────────────
  const [sendingReset, setSendingReset] = useState(false);

  // Load user settings from Firestore
  useEffect(() => {
    if (!user?.uid) return;
    getDoc(doc(db, 'users', user.uid)).then((snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setProfileVisibility(data.profileVisibility ?? 'public');
        setBlockedUsers(data.blockedUsers ?? []);
      }
    });
  }, [user?.uid]);

  const toggleNotification = (key: keyof typeof notifications) => {
    const next = !notifications[key];
    setNotifications((prev) => ({ ...prev, [key]: next }));
    ToastService.success(next ? 'Enabled' : 'Disabled', `${key} notifications ${next ? 'on' : 'off'}`);
  };

  // ── Change Password ──────────────────────────────────────────────────────
  const handleChangePassword = async () => {
    if (!user?.email) return;
    setSendingReset(true);
    try {
      await firebaseSendPasswordReset(user.email);
      ToastService.success('Email sent!', `A password reset link was sent to ${user.email}`);
    } catch {
      ToastService.error('Failed', 'Could not send reset email. Try again.');
    } finally {
      setSendingReset(false);
    }
  };

  // ── Profile Visibility ───────────────────────────────────────────────────
  const handleVisibilityChange = async (value: 'public' | 'connections-only') => {
    if (!user?.uid) return;
    setProfileVisibility(value);
    setSavingVisibility(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), { profileVisibility: value });
      ToastService.success('Saved', `Profile is now ${value === 'public' ? 'public' : 'connections only'}`);
    } catch {
      ToastService.error('Error', 'Could not update visibility');
    } finally {
      setSavingVisibility(false);
    }
  };

  // ── Unblock User ─────────────────────────────────────────────────────────
  const handleUnblock = async (uid: string) => {
    if (!user?.uid) return;
    setUnblockingId(uid);
    try {
      const updated = blockedUsers.filter((id) => id !== uid);
      await updateDoc(doc(db, 'users', user.uid), { blockedUsers: updated });
      setBlockedUsers(updated);
      ToastService.success('Unblocked', 'User has been unblocked');
    } catch {
      ToastService.error('Error', 'Could not unblock user');
    } finally {
      setUnblockingId(null);
    }
  };

  // ── Delete Account ───────────────────────────────────────────────────────
  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') {
      ToastService.error('Confirmation required', 'Type DELETE to confirm');
      return;
    }
    if (!firebaseUser || !user?.uid) return;

    setIsDeleting(true);
    try {
      // Delete Firestore user document
      await deleteDoc(doc(db, 'users', user.uid));
      // Delete Firebase Auth user
      await deleteUser(firebaseUser);
      await signOut();
    } catch (e: any) {
      // If "requires-recent-login" we need re-auth — show informative message
      if (e?.code === 'auth/requires-recent-login') {
        ToastService.error(
          'Re-authentication required',
          'Please sign out and sign back in, then try again.'
        );
      } else {
        ToastService.error('Error', 'Could not delete account. Please try again.');
      }
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
      setDeleteConfirmText('');
    }
  };

  const SettingRow = ({ title, description, value, onValueChange }: any) => (
    <View className="flex-row items-center justify-between py-4 px-6 border-b border-gray-100">
      <View className="flex-1 pr-4">
        <Text className="font-medium text-slate-900">{title}</Text>
        {description ? <Text className="text-sm text-gray-500">{description}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
        thumbColor={value ? '#2563eb' : '#f3f4f6'}
      />
    </View>
  );

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="flex-row items-center mb-6">
          <TouchableOpacity onPress={() => navigation.goBack()} className="mr-3">
            <ArrowLeft color="#4b5563" size={24} />
          </TouchableOpacity>
          <Text className="text-2xl font-semibold text-slate-900">Settings</Text>
        </View>

        {/* ── Notifications ─────────────────────────────────────────── */}
        <View className="bg-white rounded-xl border border-gray-200 mb-4 overflow-hidden">
          <View className="px-6 py-4 border-b border-gray-200 flex-row items-center gap-3 bg-gray-50">
            <Bell color="#4b5563" size={20} />
            <Text className="font-semibold text-slate-900">Notifications</Text>
          </View>
          <SettingRow title="Match Requests" description="When someone wants to connect" value={notifications.matchRequests} onValueChange={() => toggleNotification('matchRequests')} />
          <SettingRow title="New Messages" description="New chat messages" value={notifications.newMessages} onValueChange={() => toggleNotification('newMessages')} />
          <SettingRow title="Session Reminders" description="24h and 1h before sessions" value={notifications.sessionReminders} onValueChange={() => toggleNotification('sessionReminders')} />
          <SettingRow title="Content Uploads" description="When partners upload new content" value={notifications.contentUploaded} onValueChange={() => toggleNotification('contentUploaded')} />
          <SettingRow title="Ratings & Reviews" description="When someone rates your teaching" value={notifications.ratings} onValueChange={() => toggleNotification('ratings')} />
        </View>

        {/* ── Privacy & Visibility ──────────────────────────────────── */}
        <View className="bg-white rounded-xl border border-gray-200 mb-4 overflow-hidden">
          <View className="px-6 py-4 border-b border-gray-200 flex-row items-center gap-3 bg-gray-50">
            <Eye color="#4b5563" size={20} />
            <Text className="font-semibold text-slate-900">Profile Visibility</Text>
            {savingVisibility && <Text className="text-xs text-blue-600 ml-auto">Saving...</Text>}
          </View>
          <View className="p-4 gap-2">
            {(['public', 'connections-only'] as const).map((opt) => (
              <TouchableOpacity
                key={opt}
                onPress={() => handleVisibilityChange(opt)}
                className={`flex-row items-center gap-3 p-3 rounded-lg border ${profileVisibility === opt ? 'border-blue-600 bg-blue-50' : 'border-gray-200'}`}
              >
                {profileVisibility === opt ? <Eye color="#2563eb" size={18} /> : <EyeOff color="#9ca3af" size={18} />}
                <View className="flex-1">
                  <Text className={`font-medium ${profileVisibility === opt ? 'text-blue-700' : 'text-gray-700'}`}>
                    {opt === 'public' ? 'Public' : 'Connections Only'}
                  </Text>
                  <Text className="text-xs text-gray-500">
                    {opt === 'public' ? 'Anyone can view your profile' : 'Only accepted connections can view you'}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Security ─────────────────────────────────────────────── */}
        <View className="bg-white rounded-xl border border-gray-200 mb-4 overflow-hidden">
          <View className="px-6 py-4 border-b border-gray-200 flex-row items-center gap-3 bg-gray-50">
            <Lock color="#4b5563" size={20} />
            <Text className="font-semibold text-slate-900">Security</Text>
          </View>
          <TouchableOpacity
            onPress={handleChangePassword}
            disabled={sendingReset}
            className="flex-row items-center justify-between p-6 border-b border-gray-100 active:bg-gray-50"
          >
            <View>
              <Text className="font-medium text-slate-900">Change Password</Text>
              <Text className="text-sm text-gray-500">Send a reset link to {user?.email}</Text>
            </View>
            {sendingReset
              ? <Text className="text-blue-600 text-sm">Sending...</Text>
              : <ChevronRight color="#9ca3af" size={20} />}
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setShowBlockedModal(true)}
            className="flex-row items-center justify-between p-6 active:bg-gray-50"
          >
            <View>
              <Text className="font-medium text-slate-900">Blocked Users</Text>
              <Text className="text-sm text-gray-500">
                {blockedUsers.length > 0 ? `${blockedUsers.length} blocked user(s)` : 'No blocked users'}
              </Text>
            </View>
            <ChevronRight color="#9ca3af" size={20} />
          </TouchableOpacity>
        </View>

        {/* ── Legal ────────────────────────────────────────────────── */}
        <View className="bg-white rounded-xl border border-gray-200 mb-4 overflow-hidden">
          <View className="px-6 py-4 border-b border-gray-200 flex-row items-center gap-3 bg-gray-50">
            <Shield color="#4b5563" size={20} />
            <Text className="font-semibold text-slate-900">Legal</Text>
          </View>
          <TouchableOpacity
            onPress={() => Linking.openURL('https://www.termsfeed.com/live/sample-terms-of-service')}
            className="flex-row items-center justify-between p-6 border-b border-gray-100 active:bg-gray-50"
          >
            <View>
              <Text className="font-medium text-slate-900">Terms of Service</Text>
              <Text className="text-sm text-gray-500">Read our terms and conditions</Text>
            </View>
            <ChevronRight color="#9ca3af" size={20} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => Linking.openURL('https://www.privacypolicygenerator.info/live.php?token=sample')}
            className="flex-row items-center justify-between p-6 active:bg-gray-50"
          >
            <View>
              <Text className="font-medium text-slate-900">Privacy Policy</Text>
              <Text className="text-sm text-gray-500">How we handle your data</Text>
            </View>
            <ChevronRight color="#9ca3af" size={20} />
          </TouchableOpacity>
        </View>

        {/* ── Delete Account ───────────────────────────────────────── */}
        <TouchableOpacity
          onPress={() => setShowDeleteConfirm(true)}
          className="bg-red-50 border border-red-200 rounded-xl p-6 flex-row items-center justify-between mb-2"
        >
          <View>
            <Text className="font-bold text-red-600 mb-1">Delete Account</Text>
            <Text className="text-sm text-gray-600">Permanently delete your account and all data</Text>
          </View>
          <Trash2 color="#dc2626" size={24} />
        </TouchableOpacity>

        <Text className="text-center text-sm text-gray-400 mt-4">Skilly v1.0.0</Text>
      </ScrollView>

      {/* ── Blocked Users Modal ──────────────────────────────────────── */}
      <Modal visible={showBlockedModal} transparent animationType="slide">
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-2xl p-6" style={{ maxHeight: '70%' }}>
            <View className="flex-row items-center mb-4">
              <UserX color="#4b5563" size={22} />
              <Text className="text-lg font-bold text-slate-900 ml-2">Blocked Users</Text>
              <TouchableOpacity onPress={() => setShowBlockedModal(false)} className="ml-auto">
                <Text className="text-blue-600 font-medium">Done</Text>
              </TouchableOpacity>
            </View>
            {blockedUsers.length === 0 ? (
              <View className="items-center py-8">
                <Text className="text-gray-500">You haven't blocked anyone.</Text>
              </View>
            ) : (
              <ScrollView>
                {blockedUsers.map((uid) => (
                  <View key={uid} className="flex-row items-center justify-between py-3 border-b border-gray-100">
                    <Text className="text-gray-700 flex-1 font-mono text-sm" numberOfLines={1}>{uid}</Text>
                    <TouchableOpacity
                      onPress={() => handleUnblock(uid)}
                      disabled={unblockingId === uid}
                      className="ml-4 bg-blue-600 px-3 py-1.5 rounded-lg"
                    >
                      <Text className="text-white text-xs font-medium">
                        {unblockingId === uid ? '...' : 'Unblock'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* ── Delete Account Modal ─────────────────────────────────────── */}
      <Modal visible={showDeleteConfirm} transparent animationType="fade">
        <View className="flex-1 bg-black/50 justify-center p-4">
          <View className="bg-white rounded-xl w-full p-6">
            <View className="flex-row items-center gap-3 mb-4">
              <View className="w-12 h-12 bg-red-100 rounded-full items-center justify-center">
                <AlertTriangle color="#dc2626" size={24} />
              </View>
              <View>
                <Text className="text-xl font-bold text-red-600">Delete Account</Text>
                <Text className="text-sm text-gray-500">This action is permanent</Text>
              </View>
            </View>

            <View className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <Text className="text-sm font-semibold text-red-900 mb-1">This will:</Text>
              <Text className="text-sm text-red-800">• Delete your profile permanently</Text>
              <Text className="text-sm text-red-800">• Remove all matches and messages</Text>
              <Text className="text-sm text-red-800">• Cannot be undone</Text>
            </View>

            <Text className="text-sm font-medium text-gray-700 mb-2">Type DELETE to confirm</Text>
            <TextInput
              value={deleteConfirmText}
              onChangeText={setDeleteConfirmText}
              placeholder="DELETE"
              className="border border-gray-300 rounded-lg px-4 py-3 mb-4 text-gray-900"
              autoCapitalize="characters"
            />

            <View className="flex-row gap-3">
              <AppButton
                title="Cancel"
                variant="secondary"
                onPress={() => { setShowDeleteConfirm(false); setDeleteConfirmText(''); }}
                className="flex-1"
              />
              <AppButton
                title={isDeleting ? 'Deleting...' : 'Delete Account'}
                onPress={handleDeleteAccount}
                loading={isDeleting}
                disabled={deleteConfirmText !== 'DELETE' || isDeleting}
                className="flex-1 bg-red-600"
              />
            </View>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
}
