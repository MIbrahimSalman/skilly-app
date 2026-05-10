import { useState } from "react";
import { ChevronDown, Search, HelpCircle, Mail } from "lucide-react";
import { ScrollToTop } from "../ui/ScrollToTop";

export function FAQ() {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const faqs = [
    {
      id: 1,
      category: "Getting Started",
      question: "How does Skilly work?",
      answer:
        "Skilly is a skill exchange platform where you can teach skills you know and learn skills you want. Simply create a profile, add your offered and wanted skills, and our matching engine will connect you with compatible partners. You can then schedule sessions, exchange knowledge, and grow together!",
    },
    {
      id: 2,
      category: "Getting Started",
      question: "How do I create an account?",
      answer:
        "Click the 'Create account' button on the login page. Provide a unique username, valid email address, and a strong password (at least 8 characters with one uppercase letter and one number). You'll receive a confirmation email to verify your account.",
    },
    {
      id: 3,
      category: "Matching",
      question: "How does the matching algorithm work?",
      answer:
        "Our algorithm identifies users where your offered skills match their wanted skills and vice versa (mutual complementarity). Matches are ranked by compatibility score based on skill overlap, proficiency levels, and availability alignment.",
    },
    {
      id: 4,
      category: "Matching",
      question: "Can I send a connection request to anyone?",
      answer:
        "Yes! You can send match requests to any user on the platform. However, our matching engine specifically recommends users with complementary skills for the best learning experience.",
    },
    {
      id: 5,
      category: "Sessions",
      question: "What is a trial session?",
      answer:
        "A trial session is a single introductory session before committing to a full skill exchange. It lets both parties meet, assess teaching styles, and confirm compatibility. After the trial, both users can decide whether to continue with regular sessions.",
    },
    {
      id: 6,
      category: "Sessions",
      question: "How do I schedule a session?",
      answer:
        "Go to the Sessions tab and select a confirmed match. Click 'Propose Session', choose between trial or full session, select a date and time, and provide a Google Meet link. Your partner will be notified and can accept or propose an alternative time.",
    },
    {
      id: 7,
      category: "Sessions",
      question: "What if my partner doesn't show up?",
      answer:
        "If your partner is a no-show, you can report this through the 'Report User' feature. Multiple no-show reports may result in account suspension. We recommend confirming sessions 24 hours in advance.",
    },
    {
      id: 8,
      category: "Content",
      question: "How do I upload learning content?",
      answer:
        "Navigate to the Content tab and click 'Upload Content'. Select a confirmed match, add a title, and upload your video (MP4 format, max 500 MB). The content will only be accessible to the selected learner through secure, time-limited links.",
    },
    {
      id: 9,
      category: "Content",
      question: "Can learners download my content?",
      answer:
        "No. All content is protected with browser download disabled and served via time-limited signed URLs. Only your confirmed matched learner can view the content, and they cannot download or share it outside the platform.",
    },
    {
      id: 10,
      category: "Safety",
      question: "How do I report inappropriate behavior?",
      answer:
        "Click the flag icon on any user's profile or navigate to their profile and select 'Report User'. Choose a reason, provide detailed description, and submit. All reports are reviewed by administrators within 48 hours and kept confidential.",
    },
    {
      id: 11,
      category: "Safety",
      question: "What happens after I submit a report?",
      answer:
        "Your report is assigned a unique ID and sent to our admin team. Reports are reviewed within 48 hours. Depending on severity, actions may include warnings, temporary suspension, or permanent ban. You may be contacted for additional information.",
    },
    {
      id: 12,
      category: "Ratings",
      question: "When should I rate my exchange partner?",
      answer:
        "After each completed session, you'll be prompted to submit a rating within 48 hours. Ratings help build trust in the community and guide other users in choosing exchange partners.",
    },
    {
      id: 13,
      category: "Ratings",
      question: "Can I change or delete a rating?",
      answer:
        "No. Ratings are permanent once submitted to maintain integrity and trust. Please rate honestly and fairly. You can only submit one rating per completed exchange session.",
    },
    {
      id: 14,
      category: "Account",
      question: "How do I reset my password?",
      answer:
        "Click 'Forgot Password?' on the login screen. Enter your registered email address and you'll receive a time-limited reset link (valid for 1 hour). Follow the link to create a new password.",
    },
    {
      id: 15,
      category: "Account",
      question: "What happens if I enter the wrong password multiple times?",
      answer:
        "After 5 consecutive failed login attempts, your account will be locked for 15 minutes for security. You'll receive a warning after 3 failed attempts.",
    },
  ];

  const filteredFaqs = faqs.filter(
    (faq) =>
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categories = Array.from(new Set(faqs.map((faq) => faq.category)));

  return (
    <div className="max-w-4xl mx-auto p-4 pb-20">
      <ScrollToTop />
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <HelpCircle className="w-8 h-8 text-blue-600" />
        </div>
        <h1 className="text-3xl font-semibold mb-2">How can we help you?</h1>
        <p className="text-gray-600">Find answers to commonly asked questions</p>
      </div>

      <div className="mb-8">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
            placeholder="Search for answers..."
          />
        </div>
      </div>

      {categories.map((category) => {
        const categoryFaqs = filteredFaqs.filter((faq) => faq.category === category);
        if (categoryFaqs.length === 0) return null;

        return (
          <div key={category} className="mb-8">
            <h2 className="font-semibold text-lg mb-4 text-gray-900">{category}</h2>
            <div className="space-y-3">
              {categoryFaqs.map((faq) => (
                <div key={faq.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                  <button
                    onClick={() => setExpandedId(expandedId === faq.id ? null : faq.id)}
                    className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                  >
                    <span className="font-medium pr-4">{faq.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-gray-500 flex-shrink-0 transition-transform ${
                        expandedId === faq.id ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {expandedId === faq.id && (
                    <div className="px-6 pb-4 pt-0">
                      <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {filteredFaqs.length === 0 && (
        <div className="text-center py-12">
          <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No results found</h3>
          <p className="text-gray-600 mb-4">Try adjusting your search terms</p>
          <button
            onClick={() => setSearchQuery("")}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Clear search
          </button>
        </div>
      )}

      <div className="mt-12 bg-blue-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
            <Mail className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-lg mb-2">Still need help?</h3>
            <p className="text-gray-700 mb-4">
              Can't find what you're looking for? Our support team is here to help!
            </p>
            <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              Contact Support
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
