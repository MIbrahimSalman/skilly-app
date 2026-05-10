import { useState } from "react";
import { X, ChevronLeft, ChevronRight, Search, MessageCircle, Calendar } from "lucide-react";

interface OnboardingCarouselProps {
  onComplete: () => void;
}

export function OnboardingCarousel({ onComplete }: OnboardingCarouselProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    {
      icon: Search,
      title: "Find Your Match",
      description: "Search for skills you want to learn and connect with teachers who want to learn your skills. It's a mutual exchange!",
      color: "from-blue-400 to-purple-500",
    },
    {
      icon: MessageCircle,
      title: "Connect & Exchange",
      description: "Send connection requests and start conversations with your matches. Share content, schedule sessions, and grow together.",
      color: "from-green-400 to-emerald-500",
    },
    {
      icon: Calendar,
      title: "Schedule Sessions",
      description: "Book trial sessions to test compatibility, then schedule regular exchanges. Learn new skills while teaching yours!",
      color: "from-yellow-400 to-orange-500",
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const currentSlide = steps[currentStep];
  const Icon = currentSlide.icon;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[100]">
      <div className="bg-white rounded-2xl max-w-md w-full p-8 relative shadow-2xl">
        <button
          onClick={onComplete}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="text-center mb-8">
          <div className={`w-24 h-24 bg-gradient-to-br ${currentSlide.color} rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg`}>
            <Icon className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-3">{currentSlide.title}</h2>
          <p className="text-gray-600 leading-relaxed">{currentSlide.description}</p>
        </div>

        <div className="flex items-center justify-center gap-2 mb-6">
          {steps.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentStep(index)}
              className={`h-2 rounded-full transition-all ${
                index === currentStep ? "w-8 bg-blue-600" : "w-2 bg-gray-300 hover:bg-gray-400"
              }`}
            />
          ))}
        </div>

        <div className="flex gap-3">
          {currentStep > 0 && (
            <button
              onClick={handlePrev}
              className="flex items-center gap-2 px-6 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              <ChevronLeft className="w-5 h-5" />
              Back
            </button>
          )}
          <button
            onClick={handleNext}
            className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-bold shadow-md hover:shadow-lg"
          >
            {currentStep === steps.length - 1 ? (
              "Get Started"
            ) : (
              <>
                Next
                <ChevronRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>

        <button
          onClick={onComplete}
          className="w-full text-center text-sm text-gray-500 hover:text-gray-700 mt-4 transition-colors"
        >
          Skip tutorial
        </button>
      </div>
    </div>
  );
}
