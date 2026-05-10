import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, TextInput } from 'react-native';
import { Calendar, Clock, Video, CheckCircle, XCircle, Inbox, Info, AlertCircle } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { Avatar } from '../../components/ui/Avatar';
import { AppButton } from '../../components/ui/AppButton';
import { AppInput } from '../../components/ui/AppInput';
import { DrawerParamList } from '../../types/navigation';
import { ToastService } from '../../services/toast';

type NavigationProp = DrawerNavigationProp<DrawerParamList, 'Sessions'>;

export function SessionScheduleScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [activeTab, setActiveTab] = useState<"upcoming" | "scheduled">("upcoming");
  const [showPendingProposals, setShowPendingProposals] = useState(false);
  const [showProposalModal, setShowProposalModal] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<any>(null);
  const [proposalData, setProposalData] = useState({ date: "", time: "", meetLink: "", sessionType: "trial" });
  const [isSending, setIsSending] = useState(false);
  const [showConflict, setShowConflict] = useState(false);
  const [suggestedSlots, setSuggestedSlots] = useState<Array<{date: string, time: string}>>([]);

  const confirmedMatches = [
    { id: '1', user: "Sarah Chen", avatar: "SC", skill: "Python Programming", status: "active" },
    { id: '2', user: "James Wilson", avatar: "JW", skill: "Guitar Basics", status: "active" },
  ];

  const upcomingSessions = [
    { id: '1', user: "Sarah Chen", avatar: "SC", skill: "Python Programming", date: "2026-04-28", time: "14:00", meetLink: "https://meet.google.com/abc-defg-hij", type: "trial", status: "confirmed" },
    { id: '2', user: "James Wilson", avatar: "JW", skill: "Guitar Basics", date: "2026-04-29", time: "16:30", meetLink: "https://meet.google.com/xyz-uvwx-rst", type: "full", status: "confirmed" },
  ];

  const pendingProposals = [
    { id: '3', user: "Emma Rodriguez", avatar: "ER", skill: "React Development", date: "2026-05-01", time: "10:00", meetLink: "https://meet.google.com/proposed-link", type: "trial", status: "pending", proposedBy: "them" },
  ];

  const handleProposeSession = () => {
    if (!proposalData.date || !proposalData.time || !proposalData.meetLink) {
      ToastService.error("Missing fields", "Please fill in all required fields");
      return;
    }
    if (!proposalData.meetLink.includes("meet.google.com")) {
      ToastService.error("Invalid link", "Must be a Google Meet link");
      return;
    }

    const hasConflict = Math.random() < 0.2;
    if (hasConflict) {
      setSuggestedSlots([
        { date: "2026-05-10", time: "14:00" },
        { date: "2026-05-11", time: "16:00" },
        { date: "2026-05-12", time: "18:00" },
      ]);
      setShowConflict(true);
      ToastService.error("Scheduling conflict detected", "See suggested alternatives");
      return;
    }

    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      ToastService.success("Session proposed successfully!");
      setShowProposalModal(false);
      setProposalData({ date: "", time: "", meetLink: "", sessionType: "trial" });
    }, 1500);
  };

  const handleSelectSuggestedSlot = (slot: {date: string, time: string}) => {
    setProposalData({ ...proposalData, date: slot.date, time: slot.time });
    setShowConflict(false);
    ToastService.success("Alternative time selected");
  };

  const TabButton = ({ id, label, icon: Icon }: { id: typeof activeTab, label: string, icon: any }) => (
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
        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-2xl font-semibold text-slate-900">Sessions</Text>
          {pendingProposals.length > 0 && (
            <TouchableOpacity
              onPress={() => setShowPendingProposals(!showPendingProposals)}
              className="flex-row items-center gap-2 bg-yellow-100 px-3 py-2 rounded-lg"
            >
              <Inbox color="#854d0e" size={20} />
              <Text className="text-yellow-800 font-medium">Pending</Text>
              <View className="bg-yellow-600 px-1.5 py-0.5 rounded-full">
                <Text className="text-white text-[10px] font-bold">{pendingProposals.length}</Text>
              </View>
            </TouchableOpacity>
          )}
        </View>

        {showPendingProposals && pendingProposals.length > 0 && (
          <View className="mb-6 space-y-3">
            {pendingProposals.map((proposal) => (
              <View key={proposal.id} className="bg-yellow-50 border border-yellow-300 rounded-xl p-4 mb-3">
                <View className="flex-row items-start gap-3">
                  <Avatar initials={proposal.avatar} size="md" />
                  <View className="flex-1">
                    <View className="flex-row justify-between items-start mb-2">
                      <View>
                        <Text className="font-medium text-slate-900">{proposal.user}</Text>
                        <Text className="text-sm text-gray-600">{proposal.skill}</Text>
                      </View>
                      <View className="bg-yellow-100 px-2 py-1 rounded-full">
                        <Text className="text-xs text-yellow-700 font-bold">{proposal.type === 'trial' ? 'Trial' : 'Full'}</Text>
                      </View>
                    </View>
                    <View className="flex-row items-center gap-4 mb-3">
                      <View className="flex-row items-center gap-1">
                        <Calendar color="#4b5563" size={14} />
                        <Text className="text-sm text-gray-600">{proposal.date}</Text>
                      </View>
                      <View className="flex-row items-center gap-1">
                        <Clock color="#4b5563" size={14} />
                        <Text className="text-sm text-gray-600">{proposal.time}</Text>
                      </View>
                    </View>
                    <Text className="text-sm text-gray-700 mb-3">
                      {proposal.proposedBy === "them" ? `${proposal.user} proposed this session time` : "Waiting for response..."}
                    </Text>
                    {proposal.proposedBy === "them" && (
                      <View className="flex-row flex-wrap gap-2">
                        <TouchableOpacity onPress={() => ToastService.success("Session confirmed!")} className="flex-row items-center gap-1 bg-green-600 px-3 py-2 rounded-lg">
                          <CheckCircle color="white" size={16} />
                          <Text className="text-white text-sm font-bold">Accept</Text>
                        </TouchableOpacity>
                        <TouchableOpacity className="border border-blue-300 bg-blue-50 px-3 py-2 rounded-lg">
                          <Text className="text-blue-700 text-sm font-medium">Propose Alternative</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => ToastService.info("Session declined")} className="flex-row items-center gap-1 border border-red-300 bg-red-50 px-3 py-2 rounded-lg">
                          <XCircle color="#b91c1c" size={16} />
                          <Text className="text-red-700 text-sm font-medium">Decline</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        <View className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6">
          <View className="flex-row border-b border-gray-200">
            <TabButton id="upcoming" label="Upcoming" icon={Calendar} />
            <TabButton id="scheduled" label="Schedule" icon={Clock} />
          </View>

          <View className="p-4">
            {activeTab === 'upcoming' ? (
              <View>
                {upcomingSessions.map((session) => (
                  <View key={session.id} className="bg-white rounded-xl border border-gray-200 p-4 mb-3 shadow-sm">
                    <View className="flex-row items-start gap-3">
                      <Avatar initials={session.avatar} size="md" />
                      <View className="flex-1">
                        <View className="flex-row justify-between items-start mb-2">
                          <View>
                            <Text className="font-medium text-slate-900">{session.user}</Text>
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
                            <Text className="text-sm text-gray-600">{session.date}</Text>
                          </View>
                          <View className="flex-row items-center gap-1">
                            <Clock color="#4b5563" size={14} />
                            <Text className="text-sm text-gray-600">{session.time}</Text>
                          </View>
                        </View>
                        <TouchableOpacity className="flex-row items-center gap-1">
                          <Video color="#2563eb" size={16} />
                          <Text className="text-sm text-blue-600 font-medium">Join Google Meet</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ))}
                
                <View className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-2 flex-row gap-2">
                  <AlertCircle color="#2563eb" size={20} className="mt-0.5" />
                  <View className="flex-1">
                    <Text className="text-sm font-medium text-blue-800 mb-1">Session Reminders</Text>
                    <Text className="text-sm text-blue-800">You'll receive notifications 24 hours and 1 hour before each scheduled session</Text>
                  </View>
                </View>
              </View>
            ) : (
              <View>
                {confirmedMatches.map((match) => (
                  <View key={match.id} className="bg-white rounded-xl border border-gray-200 p-4 mb-3 flex-row items-center justify-between shadow-sm">
                    <View className="flex-row items-center gap-3">
                      <Avatar initials={match.avatar} size="md" />
                      <View>
                        <Text className="font-medium text-slate-900">{match.user}</Text>
                        <Text className="text-sm text-gray-600">{match.skill}</Text>
                      </View>
                    </View>
                    <TouchableOpacity 
                      onPress={() => {
                        setSelectedMatch(match);
                        setShowProposalModal(true);
                      }}
                      className="bg-blue-600 px-3 py-2 rounded-lg"
                    >
                      <Text className="text-white text-sm font-bold">Propose</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <Modal visible={showProposalModal} transparent animationType="fade">
        <View className="flex-1 bg-black/50 justify-center p-4">
          <View className="bg-white rounded-xl w-full p-6 max-h-[90%]">
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text className="text-xl font-semibold mb-4 text-slate-900">Propose Session with {selectedMatch?.user}</Text>
              
              <View className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                <Text className="text-sm text-blue-800"><Text className="font-bold">Tip:</Text> Choose a time that works for both of you and create a Google Meet link in advance.</Text>
              </View>

              <Text className="font-medium text-gray-700 mb-2">Session Type *</Text>
              <View className="flex-row gap-2 mb-4">
                <TouchableOpacity 
                  onPress={() => setProposalData({ ...proposalData, sessionType: 'trial' })}
                  className={`flex-1 p-3 border rounded-lg items-center ${proposalData.sessionType === 'trial' ? 'border-blue-600 bg-blue-50' : 'border-gray-300'}`}
                >
                  <Text className={`font-bold ${proposalData.sessionType === 'trial' ? 'text-blue-900' : 'text-gray-700'}`}>Trial</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={() => setProposalData({ ...proposalData, sessionType: 'full' })}
                  className={`flex-1 p-3 border rounded-lg items-center ${proposalData.sessionType === 'full' ? 'border-blue-600 bg-blue-50' : 'border-gray-300'}`}
                >
                  <Text className={`font-bold ${proposalData.sessionType === 'full' ? 'text-blue-900' : 'text-gray-700'}`}>Full</Text>
                </TouchableOpacity>
              </View>

              <AppInput label="Date (YYYY-MM-DD) *" placeholder="2026-05-15" value={proposalData.date} onChangeText={val => setProposalData({ ...proposalData, date: val })} />
              <AppInput label="Time (HH:MM) *" placeholder="14:00" value={proposalData.time} onChangeText={val => setProposalData({ ...proposalData, time: val })} />
              <AppInput label="Google Meet Link *" placeholder="https://meet.google.com/..." value={proposalData.meetLink} onChangeText={val => setProposalData({ ...proposalData, meetLink: val })} />

              {showConflict && (
                <View className="mt-2 mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
                  <Text className="font-bold text-red-900 mb-2">Scheduling Conflict</Text>
                  <Text className="text-sm text-red-800 mb-3">{selectedMatch?.user} is not available. Try these:</Text>
                  {suggestedSlots.map((slot, idx) => (
                    <TouchableOpacity key={idx} onPress={() => handleSelectSuggestedSlot(slot)} className="bg-white border border-red-200 p-2 rounded-lg mb-2">
                      <Text className="text-gray-900">{slot.date} at {slot.time}</Text>
                    </TouchableOpacity>
                  ))}
                  <TouchableOpacity onPress={() => setShowConflict(false)}>
                    <Text className="text-red-700 text-sm mt-1 underline">Try manually</Text>
                  </TouchableOpacity>
                </View>
              )}

              <View className="flex-row gap-3 mt-4">
                <AppButton title="Cancel" variant="secondary" onPress={() => { setShowProposalModal(false); setShowConflict(false); }} className="flex-1" />
                <AppButton title={isSending ? "Sending..." : "Send"} onPress={handleProposeSession} loading={isSending} className="flex-1" />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
}
