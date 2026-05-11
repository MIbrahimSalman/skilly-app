import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { ArrowLeft, Plus, X, CheckCircle2 } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { AppInput } from '../../components/ui/AppInput';
import { AppButton } from '../../components/ui/AppButton';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { ProfileStackParamList } from '../../types/navigation';
import { ToastService } from '../../services/toast';
import { useAuth } from '../../contexts/AuthContext';
import { getUser, updateUser } from '../../services/firebase/userService';

type NavigationProp = NativeStackNavigationProp<ProfileStackParamList, 'EditProfile'>;

const categories = ["Programming", "Language", "Music", "Creative", "Culinary", "Sports", "Business", "Other"];
const proficiencyLevels = ["Beginner", "Intermediate", "Advanced"];

export function EditProfileScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const [profile, setProfile] = useState({
    name: '',
    bio: '',
    location: '',
  });

  const [offeredSkills, setOfferedSkills] = useState<any[]>([]);
  const [wantedSkills, setWantedSkills] = useState<any[]>([]);
  const [availability, setAvailability] = useState<Record<string, string[]>>({});

  // Load live profile data from Firestore
  useEffect(() => {
    if (!user?.uid) return;
    getUser(user.uid).then((u) => {
      if (u) {
        setProfile({ name: u.name, bio: u.bio, location: u.location });
        setOfferedSkills(u.offeredSkills ?? []);
        setWantedSkills(u.wantedSkills ?? []);
        setAvailability(u.availability ?? {});
      }
    });
  }, [user?.uid]);

  const [newSkillOffer, setNewSkillOffer] = useState({ title: "", category: "", proficiency: "Beginner", description: "" });
  const [newSkillWant, setNewSkillWant] = useState({ title: "", category: "" });
  
  const [showAddOffer, setShowAddOffer] = useState(false);
  const [showAddWant, setShowAddWant] = useState(false);
  const [showAddAvailability, setShowAddAvailability] = useState(false);
  const [newAvailability, setNewAvailability] = useState({ day: "", time: "" });
  const [skillToDelete, setSkillToDelete] = useState<{type: 'offer' | 'want' | 'availability', index: number | string} | null>(null);

  const handleAddSkillOffer = () => {
    if (!newSkillOffer.title || !newSkillOffer.category || !newSkillOffer.description) {
      ToastService.error("Missing required fields", "Please fill in all fields before adding the skill");
      return;
    }
    if (newSkillOffer.description.length > 200) {
      ToastService.error("Description too long", "Please keep the description under 200 characters");
      return;
    }

    setOfferedSkills([...offeredSkills, newSkillOffer]);
    setNewSkillOffer({ title: "", category: "", proficiency: "Beginner", description: "" });
    setShowAddOffer(false);
    ToastService.success("Skill added!");
  };

  const handleAddSkillWant = () => {
    if (!newSkillWant.title || !newSkillWant.category) {
      ToastService.error("Missing required fields", "Please fill in both title and category");
      return;
    }
    setWantedSkills([...wantedSkills, newSkillWant]);
    setNewSkillWant({ title: "", category: "" });
    setShowAddWant(false);
    ToastService.success("Skill added!");
  };

  const handleAddAvailability = () => {
    if (!newAvailability.day || !newAvailability.time) {
      ToastService.error("Missing fields", "Please fill in both day and time");
      return;
    }
    setAvailability((prev) => {
      const dayArr = prev[newAvailability.day] || [];
      return { ...prev, [newAvailability.day]: [...dayArr, newAvailability.time] };
    });
    setNewAvailability({ day: "", time: "" });
    setShowAddAvailability(false);
    ToastService.success("Availability added!");
  };

  const handleDeleteItem = () => {
    if (!skillToDelete) return;
    if (skillToDelete.type === 'offer') {
      setOfferedSkills(offeredSkills.filter((_, i) => i !== skillToDelete.index));
    } else if (skillToDelete.type === 'want') {
      setWantedSkills(wantedSkills.filter((_, i) => i !== skillToDelete.index));
    } else if (skillToDelete.type === 'availability') {
      const day = skillToDelete.index as string;
      setAvailability((prev) => {
        const next = { ...prev };
        delete next[day];
        return next;
      });
    }
    ToastService.success("Item removed");
    setSkillToDelete(null);
  };

  const handleSave = async () => {
    if (!profile.name.trim()) {
      ToastService.error('Name is required', 'Please enter your display name');
      return;
    }
    if (profile.bio.length > 300) {
      ToastService.error('Bio too long', 'Please keep your bio under 300 characters');
      return;
    }
    if (!user?.uid) return;

    setIsSaving(true);
    try {
      await updateUser(user.uid, {
        name: profile.name,
        bio: profile.bio,
        location: profile.location,
        offeredSkills,
        wantedSkills,
        availability,
      } as any);
      setShowSuccess(true);
      ToastService.success('Profile saved successfully!');
      setTimeout(() => {
        setShowSuccess(false);
        navigation.goBack();
      }, 1500);
    } catch {
      ToastService.error('Save failed', 'Could not save your profile. Try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const bioCharsLeft = 300 - profile.bio.length;
  const descCharsLeft = 200 - newSkillOffer.description.length;

  if (showSuccess) {
    return (
      <ScreenWrapper className="px-6 justify-center items-center">
        <View className="bg-white rounded-2xl p-8 w-full items-center shadow-sm border border-gray-100">
          <View className="w-16 h-16 bg-green-100 rounded-full items-center justify-center mb-4">
            <CheckCircle2 color="#16a34a" size={32} />
          </View>
          <Text className="text-2xl font-semibold mb-2 text-center text-slate-900">Saved!</Text>
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <View className="flex-row justify-between items-center mb-6">
          <TouchableOpacity onPress={() => navigation.goBack()} className="flex-row items-center gap-2">
            <ArrowLeft color="#4b5563" size={20} />
            <Text className="text-gray-600 font-medium">Back</Text>
          </TouchableOpacity>
          <AppButton 
            title={isSaving ? "Saving..." : "Save Changes"}
            onPress={handleSave}
            loading={isSaving}
            size="sm"
          />
        </View>

        <View className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <Text className="font-semibold text-lg mb-4 text-slate-900">Personal Information</Text>
          <AppInput
            label="Display Name"
            value={profile.name}
            onChangeText={(val) => setProfile({ ...profile, name: val })}
          />
          <AppInput
            label="Location"
            placeholder="City, State/Country"
            value={profile.location}
            onChangeText={(val) => setProfile({ ...profile, location: val })}
          />
          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-1">Bio (max 300 characters)</Text>
            <TextInput
              multiline
              numberOfLines={4}
              value={profile.bio}
              onChangeText={(val) => setProfile({ ...profile, bio: val })}
              textAlignVertical="top"
              className="border border-gray-300 rounded-lg p-3 min-h-[100px] text-gray-900 focus:border-blue-500"
            />
            <View className="flex-row justify-between mt-1">
              <Text className="text-xs text-gray-500 flex-1">Describe your interests and experience</Text>
              <Text className={`text-xs ${bioCharsLeft < 0 ? 'text-red-600' : 'text-gray-500'}`}>
                {bioCharsLeft} left
              </Text>
            </View>
          </View>
        </View>

        <View className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="font-semibold text-lg text-slate-900">Skills I Offer</Text>
            <TouchableOpacity onPress={() => setShowAddOffer(true)} className="flex-row items-center gap-1">
              <Plus color="#2563eb" size={16} />
              <Text className="text-blue-600 font-medium text-sm">Add Skill</Text>
            </TouchableOpacity>
          </View>

          {showAddOffer && (
            <View className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
              <View className="flex-row justify-between items-center mb-4">
                <Text className="font-medium text-sm">Add New Skill</Text>
                <TouchableOpacity onPress={() => setShowAddOffer(false)}>
                  <X color="#9ca3af" size={20} />
                </TouchableOpacity>
              </View>
              <AppInput
                placeholder="Skill title (e.g., Python Programming)"
                value={newSkillOffer.title}
                onChangeText={(val) => setNewSkillOffer({ ...newSkillOffer, title: val })}
              />
              <Text className="text-xs text-gray-600 mb-2 font-medium">Category</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setNewSkillOffer({ ...newSkillOffer, category: cat })}
                    className={`px-3 py-1.5 rounded-full mr-2 border ${newSkillOffer.category === cat ? 'bg-blue-600 border-blue-600' : 'bg-white border-gray-300'}`}
                  >
                    <Text className={newSkillOffer.category === cat ? 'text-white text-xs' : 'text-gray-700 text-xs'}>{cat}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              
              <Text className="text-xs text-gray-600 mb-2 font-medium">Proficiency</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
                {proficiencyLevels.map((prof) => (
                  <TouchableOpacity
                    key={prof}
                    onPress={() => setNewSkillOffer({ ...newSkillOffer, proficiency: prof })}
                    className={`px-3 py-1.5 rounded-full mr-2 border ${newSkillOffer.proficiency === prof ? 'bg-blue-600 border-blue-600' : 'bg-white border-gray-300'}`}
                  >
                    <Text className={newSkillOffer.proficiency === prof ? 'text-white text-xs' : 'text-gray-700 text-xs'}>{prof}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <TextInput
                multiline
                numberOfLines={3}
                value={newSkillOffer.description}
                onChangeText={(val) => setNewSkillOffer({ ...newSkillOffer, description: val })}
                placeholder="Brief description..."
                textAlignVertical="top"
                className="border border-gray-300 bg-white rounded-lg p-3 min-h-[80px] text-gray-900 focus:border-blue-500 mb-1"
              />
              <Text className={`text-xs text-right mb-4 ${descCharsLeft < 0 ? 'text-red-600' : 'text-gray-500'}`}>
                {descCharsLeft} left
              </Text>
              
              <AppButton title="Add Skill" onPress={handleAddSkillOffer} disabled={!newSkillOffer.title || !newSkillOffer.category || !newSkillOffer.description || descCharsLeft < 0} />
            </View>
          )}

          {offeredSkills.map((skill, index) => (
            <View key={index} className="border border-gray-200 rounded-lg p-4 mb-3">
              <View className="flex-row justify-between items-start">
                <View className="flex-1">
                  <View className="flex-row items-center gap-2 mb-1">
                    <Text className="font-medium text-slate-900">{skill.title}</Text>
                    <View className="bg-blue-100 px-2 py-0.5 rounded-full">
                      <Text className="text-xs text-blue-700">{skill.proficiency}</Text>
                    </View>
                  </View>
                  <Text className="text-sm text-gray-500 mb-2">{skill.category}</Text>
                  <Text className="text-sm text-gray-700">{skill.description}</Text>
                </View>
                <TouchableOpacity onPress={() => setSkillToDelete({type: 'offer', index})} className="p-1">
                  <X color="#9ca3af" size={20} />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        <View className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="font-semibold text-lg text-slate-900">Skills I Want to Learn</Text>
            <TouchableOpacity onPress={() => setShowAddWant(true)} className="flex-row items-center gap-1">
              <Plus color="#2563eb" size={16} />
              <Text className="text-blue-600 font-medium text-sm">Add Skill</Text>
            </TouchableOpacity>
          </View>

          {showAddWant && (
            <View className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
              <View className="flex-row justify-between items-center mb-4">
                <Text className="font-medium text-sm">Add Skill to Learn</Text>
                <TouchableOpacity onPress={() => setShowAddWant(false)}>
                  <X color="#9ca3af" size={20} />
                </TouchableOpacity>
              </View>
              <AppInput
                placeholder="Skill you want to learn"
                value={newSkillWant.title}
                onChangeText={(val) => setNewSkillWant({ ...newSkillWant, title: val })}
              />
              <Text className="text-xs text-gray-600 mb-2 font-medium">Category</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setNewSkillWant({ ...newSkillWant, category: cat })}
                    className={`px-3 py-1.5 rounded-full mr-2 border ${newSkillWant.category === cat ? 'bg-blue-600 border-blue-600' : 'bg-white border-gray-300'}`}
                  >
                    <Text className={newSkillWant.category === cat ? 'text-white text-xs' : 'text-gray-700 text-xs'}>{cat}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <AppButton title="Add Skill" onPress={handleAddSkillWant} disabled={!newSkillWant.title || !newSkillWant.category} />
            </View>
          )}

          <View className="flex-row flex-wrap gap-3">
            {wantedSkills.map((skill, index) => (
              <View key={index} className="flex-row items-center gap-2 bg-gray-100 px-3 py-2 rounded-lg">
                <View>
                  <Text className="font-medium text-sm text-slate-900">{skill.title}</Text>
                  <Text className="text-xs text-gray-500">{skill.category}</Text>
                </View>
                <TouchableOpacity onPress={() => setSkillToDelete({type: 'want', index})} className="ml-2">
                  <X color="#9ca3af" size={16} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        <View className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="font-semibold text-lg text-slate-900">Weekly Availability</Text>
            <TouchableOpacity onPress={() => setShowAddAvailability(true)} className="flex-row items-center gap-1">
              <Plus color="#2563eb" size={16} />
              <Text className="text-blue-600 font-medium text-sm">Add Time</Text>
            </TouchableOpacity>
          </View>

          {showAddAvailability && (
            <View className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
              <View className="flex-row justify-between items-center mb-4">
                <Text className="font-medium text-sm">Add Working Hours</Text>
                <TouchableOpacity onPress={() => setShowAddAvailability(false)}>
                  <X color="#9ca3af" size={20} />
                </TouchableOpacity>
              </View>
              <AppInput
                placeholder="Day (e.g., Monday, Weekends)"
                value={newAvailability.day}
                onChangeText={(val) => setNewAvailability({ ...newAvailability, day: val })}
              />
              <AppInput
                placeholder="Time (e.g., 9:00 AM - 5:00 PM)"
                value={newAvailability.time}
                onChangeText={(val) => setNewAvailability({ ...newAvailability, time: val })}
              />
              <AppButton title="Add Hours" onPress={handleAddAvailability} disabled={!newAvailability.day || !newAvailability.time} />
            </View>
          )}

          {Object.entries(availability).map(([day, times]) => (
            <View key={day} className="flex-row items-start justify-between mb-3 border border-gray-200 p-3 rounded-lg">
              <View className="flex-1">
                <Text className="font-medium text-sm text-gray-700 mb-2">{day}</Text>
                <View className="flex-row flex-wrap gap-2">
                  {times.map((time, idx) => (
                    <View key={idx} className="bg-green-50 px-3 py-1 rounded-lg">
                      <Text className="text-sm text-green-700">{time}</Text>
                    </View>
                  ))}
                </View>
              </View>
              <TouchableOpacity onPress={() => setSkillToDelete({type: 'availability', index: day})} className="p-1 ml-2">
                <X color="#9ca3af" size={20} />
              </TouchableOpacity>
            </View>
          ))}
        </View>


      </ScrollView>

      <ConfirmDialog
        visible={!!skillToDelete}
        title="Remove Skill?"
        message={`Are you sure you want to remove this item?`}
        confirmText="Remove"
        cancelText="Cancel"
        onConfirm={handleDeleteItem}
        onCancel={() => setSkillToDelete(null)}
      />
    </ScreenWrapper>
  );
}
