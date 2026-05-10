import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { ArrowLeft, Flag, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { ScrollToTop } from "../ui/ScrollToTop";

export function ReportUser() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [selectedReason, setSelectedReason] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const user = {
    name: "Emma Rodriguez",
    avatar: "ER",
  };

  const reasons = [
    "Incomplete or abandoned exchange",
    "Inappropriate behavior or communication",
    "Fraudulent activity or scam",
    "No-show for scheduled sessions",
    "Misrepresentation of skills",
    "Harassment or bullying",
    "Other (explain in description)",
  ];

  const handleSubmit = () => {
    if (!selectedReason) {
      toast.error("Reason required", {
        description: "Please select a reason for reporting this user",
      });
      return;
    }

    if (!description || description.trim().length === 0) {
      toast.error("Description required", {
        description: "Please provide details about the incident",
      });
      return;
    }

    if (description.length < 20) {
      toast.error("Description too short", {
        description: "Please provide at least 20 characters of detail",
      });
      return;
    }

    if (description.length > 1000) {
      toast.error("Description too long", {
        description: "Please keep your description under 1000 characters",
      });
      return;
    }

    setIsSubmitting(true);
    toast.loading("Submitting report...", { id: "submit-report" });

    setTimeout(() => {
      const reportId = Math.floor(Math.random() * 100000);
      setIsSubmitting(false);
      setSubmitted(true);
      toast.success("Report submitted successfully", {
        id: "submit-report",
        description: `Report ID: #RPT-${reportId}. Our team will review within 48 hours.`,
      });

      setTimeout(() => {
        navigate("/app");
      }, 2500);
    }, 1500);
  };

  if (submitted) {
    return (
      <div className="max-w-4xl mx-auto p-4 pb-20">
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-semibold mb-2">Report Submitted</h2>
          <p className="text-gray-600 mb-4">
            Thank you for reporting this issue. Our team will review your report and take appropriate action within 48 hours.
          </p>
          <p className="text-sm text-gray-500 mb-2">
            Report ID: <span className="font-mono">#RPT-{Math.floor(Math.random() * 100000)}</span>
          </p>
          <p className="text-sm text-gray-500">Redirecting to home...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 pb-20">
      <ScrollToTop />
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </button>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
            <Flag className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold">Report User</h1>
            <p className="text-gray-600">Reporting: {user.name}</p>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-yellow-800">
              <p className="font-medium mb-1">Important Information</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Reports are reviewed by administrators within 48 hours</li>
                <li>False reports may result in action against your account</li>
                <li>All reports are kept confidential</li>
                <li>You may be contacted for additional information</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Reason for Report <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2">
              {reasons.map((reason) => (
                <label
                  key={reason}
                  className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <input
                    type="radio"
                    name="reason"
                    value={reason}
                    checked={selectedReason === reason}
                    onChange={(e) => setSelectedReason(e.target.value)}
                    className="mt-0.5 w-4 h-4 text-blue-600 focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{reason}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Detailed Description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={6}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Please provide as much detail as possible about the incident, including dates, times, and specific examples..."
            />
            <div className="flex items-center justify-between mt-1">
              <p className="text-xs text-gray-500">Maximum 1000 characters</p>
              <p
                className={`text-sm ${
                  description.length > 1000
                    ? "text-red-600"
                    : description.length > 900
                    ? "text-yellow-600"
                    : "text-gray-500"
                }`}
              >
                {description.length}/1000
              </p>
            </div>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-800">
              <strong>Warning:</strong> Submitting false reports is a violation of our terms of service and may result in suspension or permanent ban from Skilly.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => navigate(-1)}
              disabled={isSubmitting}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!selectedReason || !description || description.length > 1000 || isSubmitting}
              className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Submitting Report...
                </>
              ) : (
                <>
                  <Flag className="w-5 h-5" />
                  Submit Report
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
