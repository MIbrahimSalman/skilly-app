import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Linking } from 'react-native';
import { ChevronDown, Search, HelpCircle, Phone, ArrowLeft } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { AppButton } from '../../components/ui/AppButton';
import { DrawerParamList } from '../../types/navigation';

type NavigationProp = DrawerNavigationProp<DrawerParamList, 'FAQ'>;

const faqs = [
  { id: 1, category: "Getting Started", question: "How does Skilly work?", answer: "Skilly is a skill exchange platform where you can teach skills you know and learn skills you want. Simply create a profile, add your offered and wanted skills, and our matching engine will connect you with compatible partners." },
  { id: 2, category: "Getting Started", question: "How do I create an account?", answer: "Click the 'Create account' button on the login page. Provide a unique username, valid email address, and a strong password." },
  { id: 3, category: "Matching", question: "How does the matching algorithm work?", answer: "Our algorithm identifies users where your offered skills match their wanted skills and vice versa (mutual complementarity). Matches are ranked by compatibility score." },
  { id: 4, category: "Matching", question: "Can I send a connection request to anyone?", answer: "Yes! You can send match requests to any user on the platform. However, our matching engine specifically recommends users with complementary skills." },
  { id: 5, category: "Sessions", question: "What is a trial session?", answer: "A trial session is a single introductory session before committing to a full skill exchange. It lets both parties meet, assess teaching styles, and confirm compatibility." },
  { id: 6, category: "Sessions", question: "How do I schedule a session?", answer: "Go to the Sessions tab and select a confirmed match. Click 'Propose Session', choose between trial or full session, select a date and time, and provide a Google Meet link." },
];

export function FAQScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const filteredFaqs = faqs.filter(faq =>
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categories = Array.from(new Set(faqs.map((faq) => faq.category)));

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center mb-6">
          <TouchableOpacity onPress={() => navigation.goBack()} className="mr-3">
            <ArrowLeft color="#4b5563" size={24} />
          </TouchableOpacity>
          <Text className="text-2xl font-semibold text-slate-900">FAQ & Help</Text>
        </View>

        <View className="items-center mb-8">
          <View className="w-16 h-16 bg-blue-100 rounded-full items-center justify-center mb-4">
            <HelpCircle color="#2563eb" size={32} />
          </View>
          <Text className="text-2xl font-semibold mb-2 text-slate-900 text-center">How can we help you?</Text>
          <Text className="text-gray-600 text-center">Find answers to commonly asked questions</Text>
        </View>

        <View className="flex-row items-center bg-white border border-gray-300 rounded-lg px-4 mb-8">
          <Search color="#9ca3af" size={20} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search for answers..."
            className="flex-1 py-4 px-3 text-lg"
          />
        </View>

        {categories.map((category) => {
          const categoryFaqs = filteredFaqs.filter((faq) => faq.category === category);
          if (categoryFaqs.length === 0) return null;

          return (
            <View key={category} className="mb-6">
              <Text className="font-semibold text-lg mb-4 text-gray-900">{category}</Text>
              <View className="space-y-3">
                {categoryFaqs.map((faq) => (
                  <View key={faq.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden mb-3">
                    <TouchableOpacity
                      onPress={() => setExpandedId(expandedId === faq.id ? null : faq.id)}
                      className="px-6 py-4 flex-row items-center justify-between bg-white"
                    >
                      <Text className="font-medium text-gray-900 flex-1 pr-4">{faq.question}</Text>
                      <ChevronDown color="#6b7280" size={20} className={expandedId === faq.id ? "rotate-180" : ""} />
                    </TouchableOpacity>
                    {expandedId === faq.id && (
                      <View className="px-6 pb-4">
                        <Text className="text-gray-700 leading-relaxed">{faq.answer}</Text>
                      </View>
                    )}
                  </View>
                ))}
              </View>
            </View>
          );
        })}

        {filteredFaqs.length === 0 && (
          <View className="items-center py-12">
            <Search color="#d1d5db" size={64} className="mb-4" />
            <Text className="text-lg font-medium text-gray-900 mb-2">No results found</Text>
            <Text className="text-gray-600 mb-4">Try adjusting your search terms</Text>
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Text className="text-blue-600 font-medium">Clear search</Text>
            </TouchableOpacity>
          </View>
        )}

        <View className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <View className="flex-row items-start gap-4">
            <View className="w-12 h-12 bg-blue-100 rounded-full items-center justify-center">
              <Phone color="#2563eb" size={24} />
            </View>
            <View className="flex-1">
              <Text className="font-semibold text-lg mb-2 text-blue-900">Still need help?</Text>
              <Text className="text-gray-700 mb-1">Can't find what you're looking for? Call us directly!</Text>
              <Text className="text-blue-600 text-sm font-medium mb-4">+92 333 4968534</Text>
              <AppButton
                title="Call Support"
                onPress={() => Linking.openURL('tel:+923334968534').catch(() => {})}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}
