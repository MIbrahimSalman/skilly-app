import { useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, Mail, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || email.trim().length === 0) {
      setError("Email address is required");
      toast.error("Email required", {
        description: "Please enter your email address to reset your password",
      });
      return;
    }

    if (!email.includes("@") || !email.includes(".")) {
      setError("Please enter a valid email address (e.g., you@example.com)");
      toast.error("Invalid email format", {
        description: "Email must contain @ and a domain",
      });
      return;
    }

    setIsLoading(true);
    toast.loading("Sending reset link...", { id: "reset-password" });

    setTimeout(() => {
      setIsLoading(false);
      setShowSuccess(true);
      toast.success("Reset link sent!", {
        id: "reset-password",
        description: `Check your email at ${email}`,
      });
    }, 1500);
  };

  if (showSuccess) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-semibold mb-2">Check your email</h2>
          <p className="text-gray-600 mb-6">
            We've sent a password reset link to <strong>{email}</strong>
          </p>
          <p className="text-sm text-gray-500 mb-6">
            The link will expire in 1 hour for security reasons
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to login
      </Link>

      <h2 className="text-2xl font-semibold mb-2">Forgot your password?</h2>
      <p className="text-gray-600 mb-6">
        Enter your email address and we'll send you a link to reset your password
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-start gap-3 bg-red-50 border-2 border-red-300 text-red-900 px-4 py-3 rounded-lg">
            <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold">Invalid Email</p>
              <p className="text-sm mt-1">{error}</p>
            </div>
          </div>
        )}

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            Email address <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              className={`w-full pl-11 pr-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                error
                  ? "border-red-500 bg-red-50"
                  : email && email.includes("@") && email.includes(".")
                  ? "border-green-500 bg-green-50"
                  : "border-gray-300"
              }`}
              placeholder="you@example.com"
              autoComplete="email"
              autoFocus
              disabled={isLoading}
            />
          </div>
          {email && email.includes("@") && email.includes(".") && !error && (
            <p className="mt-2 text-sm text-green-700 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              Valid email format
            </p>
          )}
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3">
          <p className="text-sm text-blue-800">
            <strong>Note:</strong> The reset link will expire in 1 hour. Check your spam folder if you don't see the email.
          </p>
        </div>

        <button
          type="submit"
          disabled={isLoading || !email}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 active:bg-blue-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Sending reset link...</span>
            </>
          ) : (
            "Send Reset Link"
          )}
        </button>

        {isLoading && (
          <div className="text-center">
            <p className="text-sm text-gray-600">Sending password reset email...</p>
          </div>
        )}
      </form>
    </div>
  );
}
