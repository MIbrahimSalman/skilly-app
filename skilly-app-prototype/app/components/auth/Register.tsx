import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { Eye, EyeOff, Check, X, Loader2, CheckCircle2, Save } from "lucide-react";
import { toast } from "sonner";

export function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(() => {
    const saved = localStorage.getItem('registrationProgress');
    return saved ? JSON.parse(saved) : {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    };
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [hasSavedProgress, setHasSavedProgress] = useState(() => {
    return localStorage.getItem('registrationProgress') !== null;
  });

  useEffect(() => {
    if (hasSavedProgress) {
      toast.success("Welcome back!", {
        description: "Your registration progress has been restored",
      });
      setHasSavedProgress(false);
    }
  }, []);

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

    if (!formData.username) {
      newErrors.username = "Username is required";
    } else if (formData.username.length < 3) {
      newErrors.username = "Username must be at least 3 characters";
    }

    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!formData.email.includes("@") || !formData.email.includes(".")) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (!allRequirementsMet) {
      newErrors.password = "Password does not meet all requirements";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveAndExit = () => {
    if (!formData.username && !formData.email && !formData.password) {
      toast.error("Nothing to save", {
        description: "Fill in some fields before saving your progress",
      });
      return;
    }

    localStorage.setItem('registrationProgress', JSON.stringify(formData));
    toast.success("Progress saved!", {
      description: "You can resume registration anytime",
    });

    setTimeout(() => {
      navigate("/");
    }, 1000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setShowSuccess(true);
      // Clear saved progress after successful registration
      localStorage.removeItem('registrationProgress');

      setTimeout(() => {
        navigate("/");
      }, 2000);
    }, 1500);
  };

  if (showSuccess) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-semibold mb-2">Account created successfully!</h2>
        <p className="text-gray-600 mb-4">
          A confirmation email has been sent to {formData.email}
        </p>
        <p className="text-sm text-gray-500">Redirecting to login...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8">
      <h2 className="text-2xl font-semibold mb-6">Create your account</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {hasSavedProgress && (
          <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3">
            <p className="text-sm text-green-800 font-medium">
              ✓ Your progress has been restored! Continue where you left off.
            </p>
          </div>
        )}

        <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3">
          <p className="text-sm text-blue-800 font-medium mb-2">Account Requirements:</p>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>• Username: At least 3 characters</li>
            <li>• Email: Valid email address</li>
            <li>• Password: 8+ characters with uppercase and number</li>
          </ul>
        </div>

        <div>
          <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
            Username <span className="text-red-500">*</span>
          </label>
          <input
            id="username"
            type="text"
            value={formData.username}
            onChange={(e) => handleChange("username", e.target.value)}
            className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
              errors.username
                ? "border-red-500 bg-red-50"
                : formData.username && isUsernameValid
                ? "border-green-500 bg-green-50"
                : "border-gray-300"
            }`}
            placeholder="Choose a username (min 3 characters)"
            autoComplete="username"
          />
          {errors.username && (
            <p className="mt-2 text-sm text-red-700 font-medium flex items-center gap-1">
              <X className="w-4 h-4" />
              {errors.username}
            </p>
          )}
          {formData.username && isUsernameValid && !errors.username && (
            <p className="mt-2 text-sm text-green-700 font-medium flex items-center gap-1">
              <Check className="w-4 h-4" />
              Username is valid
            </p>
          )}
          {formData.username && !isUsernameValid && !errors.username && (
            <p className="mt-2 text-sm text-gray-600">At least 3 characters required</p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            Email address <span className="text-red-500">*</span>
          </label>
          <input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => handleChange("email", e.target.value)}
            className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
              errors.email
                ? "border-red-500 bg-red-50"
                : formData.email && isEmailValid
                ? "border-green-500 bg-green-50"
                : "border-gray-300"
            }`}
            placeholder="you@example.com"
            autoComplete="email"
          />
          {errors.email && (
            <p className="mt-2 text-sm text-red-700 font-medium flex items-center gap-1">
              <X className="w-4 h-4" />
              {errors.email}
            </p>
          )}
          {formData.email && isEmailValid && !errors.email && (
            <p className="mt-2 text-sm text-green-700 font-medium flex items-center gap-1">
              <Check className="w-4 h-4" />
              Email format is valid
            </p>
          )}
          {formData.email && !isEmailValid && !errors.email && (
            <p className="mt-2 text-sm text-gray-600">Must include @ and domain (e.g., .com)</p>
          )}
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
            Password <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={formData.password}
              onChange={(e) => handleChange("password", e.target.value)}
              className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-12 transition-colors ${
                errors.password
                  ? "border-red-500 bg-red-50"
                  : formData.password && allRequirementsMet
                  ? "border-green-500 bg-green-50"
                  : "border-gray-300"
              }`}
              placeholder="Create a strong password"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          <div className="mt-3 bg-gray-50 border border-gray-200 rounded-lg p-3">
            <p className="text-xs font-semibold text-gray-700 mb-2">Password Requirements:</p>
            <div className="space-y-1.5">
              {passwordRequirements.map((req, index) => (
                <div
                  key={index}
                  className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                    req.met ? "text-green-700" : "text-gray-600"
                  }`}
                >
                  {req.met ? (
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  ) : (
                    <div className="w-5 h-5 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
                      <X className="w-3 h-3 text-gray-500" />
                    </div>
                  )}
                  {req.label}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
            Confirm password <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              value={formData.confirmPassword}
              onChange={(e) => handleChange("confirmPassword", e.target.value)}
              className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-12 transition-colors ${
                errors.confirmPassword
                  ? "border-red-500 bg-red-50"
                  : passwordsMatch
                  ? "border-green-500 bg-green-50"
                  : "border-gray-300"
              }`}
              placeholder="Re-enter your password"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
              tabIndex={-1}
            >
              {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="mt-2 text-sm text-red-700 font-medium flex items-center gap-1">
              <X className="w-4 h-4" />
              {errors.confirmPassword}
            </p>
          )}
          {passwordsMatch && (
            <p className="mt-2 text-sm text-green-700 font-bold flex items-center gap-1">
              <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                <Check className="w-3 h-3 text-white" />
              </div>
              Passwords match perfectly!
            </p>
          )}
          {formData.confirmPassword &&
            !passwordsMatch &&
            !errors.confirmPassword && (
              <p className="mt-2 text-sm text-red-600 font-medium flex items-center gap-1">
                <X className="w-4 h-4" />
                Passwords do not match
              </p>
            )}
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleSaveAndExit}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 px-6 py-3 border-2 border-blue-300 text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 transition-all font-medium disabled:opacity-50"
          >
            <Save className="w-5 h-5" />
            Save & Exit
          </button>
          <button
            type="submit"
            disabled={isLoading || !formData.username || !formData.email || !formData.password || !formData.confirmPassword || !allRequirementsMet || !passwordsMatch}
            className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 active:bg-blue-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Creating your account...</span>
              </>
            ) : (
              "Create Account"
            )}
          </button>
        </div>

        {isLoading && (
          <div className="text-center">
            <p className="text-sm text-gray-600">Setting up your profile and sending confirmation email...</p>
          </div>
        )}

        <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3">
          <p className="text-xs text-gray-600">
            💡 <strong>Tip:</strong> Click "Save & Exit" to save your progress and complete registration later
          </p>
        </div>
      </form>

      <div className="mt-6 text-center">
        <p className="text-gray-600">
          Already have an account?{" "}
          <Link to="/" className="text-blue-600 hover:text-blue-700 font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
