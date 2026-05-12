import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, ActivityIndicator, Linking } from 'react-native';
import { Calendar, Clock, Video, CheckCircle, XCircle, Inbox, Info, AlertCircle } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { Avatar } from '../../components/ui/Avatar';
import { AppButton } from '../../components/ui/AppButton';
import { AppInput } from '../../components/ui/AppInput';
import { DrawerParamList } from '../../types/navigation';
import { ToastService } from '../../services/toast';
import { useAuth } from '../../contexts/AuthContext';
import {
  subscribeToSessions,
  proposeSession,
  updateSessionStatus,
  SessionDoc,
} from '../../services/firebase/sessionService';
import { getUser } from '../../services/firebase/userService';
import { getAcceptedConnections, ConnectionRequest } from '../../services/firebase/requestService';
import DateTimePicker from '@react-native-community/datetimepicker';



type NavigationProp = DrawerNavigationProp<DrawerParamList, 'Sessions'>;

export function SessionScheduleScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'upcoming' | 'scheduled'>('upcoming');
  const [showPendingProposals, setShowPendingProposals] = useState(false);
  const [showProposalModal, setShowProposalModal] = useState(false);
  const [sessions, setSessions] = useState<SessionDoc[]>([]);
  const [connections, setConnections] = useState<ConnectionRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDateObj, setSelectedDateObj] = useState(new Date());

  const [showTimePicker, setShowTimePicker] = useState(false);
  const [selectedTimeObj, setSelectedTimeObj] = useState(new Date());

  const generateMeetLink = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyz';
    const getGroup = (len: number) => Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    return `https://meet.google.com/${getGroup(3)}-${getGroup(4)}-${getGroup(3)}`;
  };

  // Proposal form state
  const [proposalTargetUid, setProposalTargetUid] = useState('');
  const [proposalTargetName, setProposalTargetName] = useState('');
  const [proposalData, setProposalData] = useState({
    date: '',
    time: '',
    meetLink: '',
    sessionType: 'trial' as 'trial' | 'full',
    skill: '',
  });

  // Subscribe to all sessions for the current user
  useEffect(() => {
    if (!user?.uid) return;

    getAcceptedConnections(user.uid).then(setConnections);

    const unsubscribe = subscribeToSessions(user.uid, async (rawSessions) => {
      // Enrich with other user's name from Firestore
      const enriched = await Promise.all(
        rawSessions.map(async (s) => {
          if (!s.otherUserName && s.otherUserId) {
            const other = await getUser(s.otherUserId);
            return { ...s, otherUserName: other?.name ?? 'Unknown' };
          }
          return s;
        }),
      );
      setSessions(enriched);
      setIsLoading(false);
    });

    return unsubscribe;
  }, [user?.uid]);

  const confirmedSessions = sessions.filter((s) => s.status === 'confirmed');
  const pendingReceived = sessions.filter(
    (s) => s.status === 'pending' && s.proposedBy !== user?.uid,
  );
  const pendingSent = sessions.filter(
    (s) => s.status === 'pending' && s.proposedBy === user?.uid,
  );
  const upcomingSessions = confirmedSessions.filter((s) => s.date >= new Date());

  const handleAcceptSession = async (sessionId: string) => {
    setProcessingId(sessionId);
    try {
      await updateSessionStatus(sessionId, 'confirmed');
      ToastService.success('Session confirmed!');
    } catch {
      ToastService.error('Failed to accept session');
    } finally {
      setProcessingId(null);
    }
  };

  const handleDeclineSession = async (sessionId: string) => {
    setProcessingId(sessionId);
    try {
      await updateSessionStatus(sessionId, 'declined');
      ToastService.info('Session declined');
    } catch {
      ToastService.error('Failed to decline session');
    } finally {
      setProcessingId(null);
    }
  };

  const handleProposeSession = async () => {
    if (!proposalData.date || !proposalData.time || !proposalData.meetLink || !proposalData.skill) {
      ToastService.error('Missing fields', 'Please fill in all required fields');
      return;
    }
    if (!proposalData.meetLink.includes('meet.google.com')) {
      ToastService.error('Invalid link', 'Must be a Google Meet link');
      return;
    }
    if (!user?.uid) return;

    setIsSending(true);
    try {
      const [year, month, day] = proposalData.date.split('-').map(Number);
      const [hour, minute] = proposalData.time.split(':').map(Number);
      const sessionDate = new Date(year, month - 1, day, hour, minute);

      await proposeSession({
        proposedBy: user.uid,
        proposedByName: user.name || user.username,
        participants: [user.uid, proposalTargetUid] as [string, string],
        skill: proposalData.skill,
        date: sessionDate,
        meetLink: proposalData.meetLink,
        type: proposalData.sessionType,
      });

      ToastService.success('Session proposed!', `${proposalTargetName} will be notified`);
      setShowProposalModal(false);
      setProposalData({ date: '', time: '', meetLink: '', sessionType: 'trial', skill: '' });
    } catch {
      ToastService.error('Failed to propose session', 'Please try again');
    } finally {
      setIsSending(false);
    }
  };

  const formatDate = (date: Date) =>
    date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  const TabButton = ({ id, label, icon: Icon }: { id: typeof activeTab; label: string; icon: any }) => (
    <TouchableOpacity
      onPress={() => setActiveTab(id)}
      className={`flex-1 py-4 items-center justify-center border-b-2 flex-row gap-2 ${activeTab === id ? 'border-blue-600 bg-blue-50' : 'border-transparent bg-white'}`}
    >
      <Icon color={activeTab === id ? '#2563eb' : '#4b5563'} size={20} />
      <Text className={`font-semibold ${activeTab === id ? 'text-blue-600' : 'text-gray-600'}`}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-2xl font-semibold text-slate-900">Sessions</Text>
          {pendingReceived.length > 0 && (
            <TouchableOpacity
              onPress={() => setShowPendingProposals(!showPendingProposals)}
              className="flex-row items-center gap-2 bg-yellow-100 px-3 py-2 rounded-lg"
            >
              <Inbox color="#854d0e" size={20} />
              <Text className="text-yellow-800 font-medium">Pending</Text>
              <View className="bg-yellow-600 px-1.5 py-0.5 rounded-full">
                <Text className="text-white text-[10px] font-bold">{pendingReceived.length}</Text>
              </View>
            </TouchableOpacity>
          )}
        </View>

        {isLoading ? (
          <View className="items-center py-12">
            <ActivityIndicator size="large" color="#2563EB" />
          </View>
        ) : (
          <>
            {/* Pending incoming proposals */}
            {showPendingProposals && pendingReceived.length > 0 && (
              <View className="mb-6">
                {pendingReceived.map((session) => (
                  <View key={session.id} className="bg-yellow-50 border border-yellow-300 rounded-xl p-4 mb-3">
                    <View className="flex-row items-start gap-3">
                      <Avatar initials={(session.otherUserName ?? 'UN').slice(0, 2).toUpperCase()} size="md" />
                      <View className="flex-1">
                        <View className="flex-row justify-between items-start mb-2">
                          <View>
                            <Text className="font-medium text-slate-900">{session.otherUserName}</Text>
                            <Text className="text-sm text-gray-600">{session.skill}</Text>
                          </View>
                          <View className="bg-yellow-100 px-2 py-1 rounded-full">
                            <Text className="text-xs text-yellow-700 font-bold">
                              {session.type === 'trial' ? 'Trial' : 'Full'}
                            </Text>
                          </View>
                        </View>
                        <View className="flex-row items-center gap-4 mb-3">
                          <View className="flex-row items-center gap-1">
                            <Calendar color="#4b5563" size={14} />
                            <Text className="text-sm text-gray-600">{formatDate(session.date)}</Text>
                          </View>
                          <View className="flex-row items-center gap-1">
                            <Clock color="#4b5563" size={14} />
                            <Text className="text-sm text-gray-600">{formatTime(session.date)}</Text>
                          </View>
                        </View>
                        <View className="flex-row gap-2">
                          <TouchableOpacity
                            onPress={() => handleAcceptSession(session.id)}
                            disabled={processingId === session.id}
                            className="flex-row items-center gap-1 bg-green-600 px-3 py-2 rounded-lg"
                          >
                            {processingId === session.id ? (
                              <ActivityIndicator size="small" color="white" />
                            ) : (
                              <>
                                <CheckCircle color="white" size={16} />
                                <Text className="text-white text-sm font-bold">Accept</Text>
                              </>
                            )}
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => handleDeclineSession(session.id)}
                            disabled={processingId === session.id}
                            className="flex-row items-center gap-1 border border-red-300 bg-red-50 px-3 py-2 rounded-lg"
                          >
                            <XCircle color="#b91c1c" size={16} />
                            <Text className="text-red-700 text-sm font-medium">Decline</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* Main tabs */}
            <View className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6">
              <View className="flex-row border-b border-gray-200">
                <TabButton id="upcoming" label="Upcoming" icon={Calendar} />
                <TabButton id="scheduled" label="Schedule" icon={Clock} />
              </View>

              <View className="p-4">
                {activeTab === 'upcoming' ? (
                  upcomingSessions.length > 0 ? (
                    <View>
                      {upcomingSessions.map((session) => (
                        <View key={session.id} className="bg-white rounded-xl border border-gray-200 p-4 mb-3 shadow-sm">
                          <View className="flex-row items-start gap-3">
                            <Avatar
                              initials={(session.otherUserName ?? 'UN').slice(0, 2).toUpperCase()}
                              size="md"
                            />
                            <View className="flex-1">
                              <View className="flex-row justify-between items-start mb-2">
                                <View>
                                  <Text className="font-medium text-slate-900">{session.otherUserName}</Text>
                                  <Text className="text-sm text-gray-600">{session.skill}</Text>
                                </View>
                                <View className={`px-2 py-1 rounded-full ${session.type === 'trial' ? 'bg-yellow-100' : 'bg-green-100'}`}>
                                  <Text className={`text-xs font-bold ${session.type === 'trial' ? 'text-yellow-700' : 'text-green-700'}`}>
                                    {session.type === 'trial' ? 'Trial' : 'Full'}
                                  </Text>
                                </View>
                              </View>
                              <View className="flex-row items-center gap-4 mb-3">
                                <View className="flex-row items-center gap-1">
                                  <Calendar color="#4b5563" size={14} />
                                  <Text className="text-sm text-gray-600">{formatDate(session.date)}</Text>
                                </View>
                                <View className="flex-row items-center gap-1">
                                  <Clock color="#4b5563" size={14} />
                                  <Text className="text-sm text-gray-600">{formatTime(session.date)}</Text>
                                </View>
                              </View>
                              <TouchableOpacity
                                onPress={() => Linking.openURL(session.meetLink)}
                                className="flex-row items-center gap-1"
                              >
                                <Video color="#2563eb" size={16} />
                                <Text className="text-sm text-blue-600 font-medium">Join Google Meet</Text>
                              </TouchableOpacity>
                            </View>
                          </View>
                        </View>
                      ))}

                      <View className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-2 flex-row gap-2">
                        <AlertCircle color="#2563eb" size={20} />
                        <View className="flex-1">
                          <Text className="text-sm font-medium text-blue-800 mb-1">Session Reminders</Text>
                          <Text className="text-sm text-blue-800">
                            You'll receive notifications 24 hours and 1 hour before each session
                          </Text>
                        </View>
                      </View>
                    </View>
                  ) : (
                    <View className="items-center py-12">
                      <Calendar color="#d1d5db" size={56} />
                      <Text className="text-gray-500 text-center mt-4">
                        No upcoming sessions.{'\n'}Propose one from the Schedule tab.
                      </Text>
                    </View>
                  )
                ) : (
                  // Schedule tab — propose new sessions
                  connections.length > 0 ? (
                    <View>
                      <Text className="text-sm font-medium text-gray-700 mb-3">Your connections</Text>
                      {connections.map((conn) => {
                        const isSender = conn.fromUserId === user?.uid;
                        const otherUserId = isSender ? conn.toUserId : conn.fromUserId;
                        const otherUserName = isSender ? (conn.toUserName || 'Connection') : conn.fromUserName;
                        const skill = isSender ? conn.wantedSkill : conn.skill;
                        
                        // Check if user has already proposed a session to this connection
                        const alreadyProposed = sessions.some(
                          (s) => s.proposedBy === user?.uid && s.participants?.includes(otherUserId)
                        );
                        
                        return (
                          <View key={conn.id} className="bg-white rounded-xl border border-gray-200 p-4 mb-3 flex-row items-center justify-between shadow-sm">
                            <View className="flex-row items-center gap-3">
                              <Avatar initials={otherUserName.slice(0, 2).toUpperCase()} size="md" />
                              <View>
                                <Text className="font-medium text-slate-900">{otherUserName}</Text>
                                <Text className="text-sm text-gray-600">{skill}</Text>
                              </View>
                            </View>
                            {alreadyProposed ? (
                              <View className="bg-gray-100 px-4 py-2 rounded-lg border border-gray-300">
                                <Text className="text-gray-500 text-sm font-bold">Proposed ✓</Text>
                              </View>
                            ) : (
                              <TouchableOpacity
                                onPress={() => {
                                  setProposalTargetUid(otherUserId);
                                  setProposalTargetName(otherUserName);
                                  setProposalData({ 
                                    ...proposalData, 
                                    skill: skill,
                                    meetLink: generateMeetLink()
                                  });
                                  setShowProposalModal(true);
                                }}
                                className="bg-blue-600 px-4 py-2 rounded-lg active:bg-blue-700"
                              >
                                <Text className="text-white text-sm font-bold">Propose</Text>
                              </TouchableOpacity>
                            )}
                          </View>
                        );
                      })}
                    </View>
                  ) : (
                    <View className="items-center py-12">
                      <Info color="#d1d5db" size={56} />
                      <Text className="text-gray-500 text-center mt-4">
                        Accept connection requests first,{'\n'}then propose sessions here.
                      </Text>
                    </View>
                  )
                )}
              </View>
            </View>
          </>
        )}
      </ScrollView>

      {/* Proposal modal */}
      <Modal visible={showProposalModal} transparent animationType="fade">
        <View className="flex-1 bg-black/50 justify-center p-4">
          <View className="bg-white rounded-xl w-full p-6 max-h-[90%]">
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text className="text-xl font-semibold mb-4 text-slate-900">
                Propose Session{proposalTargetName ? ` with ${proposalTargetName}` : ''}
              </Text>

              <View className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                <Text className="text-sm text-blue-800">
                  <Text className="font-bold">Tip: </Text>
                  Create a Google Meet link in advance and share it here.
                </Text>
              </View>

              <Text className="font-medium text-gray-700 mb-2">Session Type *</Text>
              <View className="flex-row gap-2 mb-4">
                <TouchableOpacity
                  onPress={() => setProposalData({ ...proposalData, sessionType: 'trial' })}
                  className={`flex-1 p-3 border rounded-lg items-center ${proposalData.sessionType === 'trial' ? 'border-blue-600 bg-blue-50' : 'border-gray-300'}`}
                >
                  <Text className={`font-bold ${proposalData.sessionType === 'trial' ? 'text-blue-900' : 'text-gray-700'}`}>Trial (30 min)</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setProposalData({ ...proposalData, sessionType: 'full' })}
                  className={`flex-1 p-3 border rounded-lg items-center ${proposalData.sessionType === 'full' ? 'border-blue-600 bg-blue-50' : 'border-gray-300'}`}
                >
                  <Text className={`font-bold ${proposalData.sessionType === 'full' ? 'text-blue-900' : 'text-gray-700'}`}>Full (60+ min)</Text>
                </TouchableOpacity>
              </View>

              <AppInput label="Skill to Practice *" placeholder="e.g., Python Programming" value={proposalData.skill} onChangeText={(val) => setProposalData({ ...proposalData, skill: val })} />

              <Text className="font-medium text-gray-700 mb-2 mt-4">Date *</Text>
              <TouchableOpacity
                onPress={() => setShowDatePicker(true)}
                className={`p-3 border rounded-lg mb-4 ${proposalData.date ? 'border-green-500 bg-green-50' : 'border-gray-300'}`}
              >
                <Text className={proposalData.date ? 'text-green-800 font-medium' : 'text-gray-500'}>
                  {proposalData.date || 'Select Date'}
                </Text>
              </TouchableOpacity>
              
              {showDatePicker && (
                <DateTimePicker
                  value={selectedDateObj}
                  mode="date"
                  display="default"
                  minimumDate={new Date()}
                  onChange={(event, selectedDate) => {
                    setShowDatePicker(false);
                    if (selectedDate) {
                      setSelectedDateObj(selectedDate);
                      const yyyy = selectedDate.getFullYear();
                      const mm = String(selectedDate.getMonth() + 1).padStart(2, '0');
                      const dd = String(selectedDate.getDate()).padStart(2, '0');
                      setProposalData({ ...proposalData, date: `${yyyy}-${mm}-${dd}` });
                    }
                  }}
                />
              )}

              <Text className="font-medium text-gray-700 mb-2">Time *</Text>
              <TouchableOpacity
                onPress={() => setShowTimePicker(true)}
                className={`p-3 border rounded-lg mb-4 ${proposalData.time ? 'border-green-500 bg-green-50' : 'border-gray-300'}`}
              >
                <Text className={proposalData.time ? 'text-green-800 font-medium' : 'text-gray-500'}>
                  {proposalData.time || 'Select Time'}
                </Text>
              </TouchableOpacity>
              
              {showTimePicker && (
                <DateTimePicker
                  value={selectedTimeObj}
                  mode="time"
                  display="default"
                  onChange={(event, selectedTime) => {
                    setShowTimePicker(false);
                    if (selectedTime) {
                      setSelectedTimeObj(selectedTime);
                      const hh = String(selectedTime.getHours()).padStart(2, '0');
                      const mm = String(selectedTime.getMinutes()).padStart(2, '0');
                      setProposalData({ ...proposalData, time: `${hh}:${mm}` });
                    }
                  }}
                />
              )}

              <AppInput label="Google Meet Link *" placeholder="https://meet.google.com/..." value={proposalData.meetLink} onChangeText={(val) => setProposalData({ ...proposalData, meetLink: val })} />

              <View className="flex-row gap-3 mt-4">
                <AppButton
                  title="Cancel"
                  variant="secondary"
                  onPress={() => setShowProposalModal(false)}
                  className="flex-1"
                />
                <AppButton
                  title={isSending ? 'Sending...' : 'Send Proposal'}
                  onPress={handleProposeSession}
                  loading={isSending}
                  className="flex-1"
                />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
}
