import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Eye, EyeOff, AlertCircle, Loader2, CheckCircle } from "lucide-react";

export function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({ email: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockTimeRemaining, setLockTimeRemaining] = useState(0);

  const validateEmail = (value: string) => {
    if (!value) {
      return "Email address is required";
    }
    if (!value.includes("@")) {
      return "Please enter a valid email address (must contain @)";
    }
    if (!value.includes(".")) {
      return "Please enter a valid email address (must contain domain)";
    }
    return "";
  };

  const validatePassword = (value: string) => {
    if (!value) {
      return "Password is required";
    }
    return "";
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    setError("");
    setFieldErrors((prev) => ({ ...prev, email: "" }));
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    setError("");
    setFieldErrors((prev) => ({ ...prev, password: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFieldErrors({ email: "", password: "" });

    if (isLocked) {
      setError(`Account is locked. Please try again in ${lockTimeRemaining} seconds.`);
      return;
    }

    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);

    if (emailError || passwordError) {
      setFieldErrors({ email: emailError, password: passwordError });
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const isValidCredentials = email === "demo@skilly.com" && password === "Demo123";

      if (!isValidCredentials) {
        const newFailedAttempts = failedAttempts + 1;
        setFailedAttempts(newFailedAttempts);

        if (newFailedAttempts >= 5) {
          setIsLocked(true);
          setLockTimeRemaining(900);
          setError("Account locked for 15 minutes due to too many failed attempts. Please try again later or reset your password.");

          const interval = setInterval(() => {
            setLockTimeRemaining((prev) => {
              if (prev <= 1) {
                clearInterval(interval);
                setIsLocked(false);
                setFailedAttempts(0);
                return 0;
              }
              return prev - 1;
            });
          }, 1000);
        } else {
          setError(`Incorrect email or password. ${5 - newFailedAttempts} attempt(s) remaining before account lock.`);
        }
        setIsLoading(false);
      } else {
        navigate("/app");
      }
    }, 1500);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8">
      <h2 className="text-2xl font-semibold mb-6">Welcome back</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 mb-4">
          <p className="text-sm text-blue-800">
            <strong>Demo Credentials:</strong> email: demo@skilly.com | password: Demo123
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-3 bg-red-50 border-2 border-red-300 text-red-900 px-4 py-3 rounded-lg">
            <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-bold">Login Failed</p>
              <p className="text-sm mt-1">{error}</p>
              {!isLocked && (
                <Link to="/forgot-password" className="text-sm underline mt-2 inline-block hover:text-red-700">
                  Forgot your password? Reset it here
                </Link>
              )}
            </div>
          </div>
        )}

        {failedAttempts >= 3 && !isLocked && (
          <div className="flex items-start gap-3 bg-yellow-50 border-2 border-yellow-300 text-yellow-900 px-4 py-3 rounded-lg">
            <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              <p className="font-bold">Warning: Multiple Failed Attempts</p>
              <p className="mt-1">Your account will be locked for 15 minutes after 5 failed login attempts</p>
              <p className="mt-1">Attempts remaining: <strong>{5 - failedAttempts}</strong></p>
            </div>
          </div>
        )}

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            Email address <span className="text-red-500">*</span>
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => handleEmailChange(e.target.value)}
            className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
              fieldErrors.email ? "border-red-500 bg-red-50" : "border-gray-300 focus:border-blue-500"
            }`}
            placeholder="you@example.com"
            autoComplete="email"
            disabled={isLoading || isLocked}
          />
          {fieldErrors.email && (
            <div className="flex items-center gap-2 mt-2 text-red-700">
              <AlertCircle className="w-4 h-4" />
              <p className="text-sm font-medium">{fieldErrors.email}</p>
            </div>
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
              value={password}
              onChange={(e) => handlePasswordChange(e.target.value)}
              className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-12 transition-colors ${
                fieldErrors.password ? "border-red-500 bg-red-50" : "border-gray-300 focus:border-blue-500"
              }`}
              placeholder="Enter your password"
              autoComplete="current-password"
              disabled={isLoading || isLocked}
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
          {fieldErrors.password && (
            <div className="flex items-center gap-2 mt-2 text-red-700">
              <AlertCircle className="w-4 h-4" />
              <p className="text-sm font-medium">{fieldErrors.password}</p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              className="w-4 h-4 border-gray-300 rounded text-blue-600 focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-600">Remember me</span>
          </label>
          <Link
            to="/forgot-password"
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isLoading || isLocked}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 active:bg-blue-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Signing in...</span>
            </>
          ) : isLocked ? (
            <>
              <AlertCircle className="w-5 h-5" />
              <span>Account Locked ({Math.floor(lockTimeRemaining / 60)}:{(lockTimeRemaining % 60).toString().padStart(2, '0')})</span>
            </>
          ) : (
            "Sign In"
          )}
        </button>

        {isLoading && (
          <div className="text-center">
            <p className="text-sm text-gray-600">Verifying your credentials...</p>
          </div>
        )}
      </form>

      <div className="mt-6 text-center">
        <p className="text-gray-600">
          Don't have an account?{" "}
          <Link to="/register" className="text-blue-600 hover:text-blue-700 font-medium">
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}
