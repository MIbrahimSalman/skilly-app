import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Upload, FileVideo, X, Loader2, CheckCircle2, AlertCircle, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { SearchableSelect } from "../ui/SearchableSelect";

export function UploadContent() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [selectedMatch, setSelectedMatch] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [error, setError] = useState("");
  const [uploadStatus, setUploadStatus] = useState("");
  const [fieldErrors, setFieldErrors] = useState({ title: "", match: "", file: "" });
  const [showRetry, setShowRetry] = useState(false);

  const matches = [
    { id: "1", name: "Sarah Chen", skill: "Python Programming" },
    { id: "2", name: "James Wilson", skill: "Guitar Basics" },
  ];

  const matchOptions = matches.map(m => `${m.name} - ${m.skill}`);

  const maxFileSize = 500 * 1024 * 1024;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > maxFileSize) {
        const sizeMB = Math.round(selectedFile.size / (1024 * 1024));
        setError(`File exceeds 500 MB limit (current: ${sizeMB} MB)`);
        setShowRetry(true);
        toast.error("File too large", {
          description: `File is ${sizeMB} MB. Maximum size is 500 MB`,
        });
        return;
      }
      setFile(selectedFile);
      setError("");
      setShowRetry(false);
      toast.success("File selected", {
        description: `${selectedFile.name} is ready to upload`,
      });
    }
  };

  const handleRetry = () => {
    setError("");
    setShowRetry(false);
    setFile(null);
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = "";
      fileInput.click();
    }
  };

  const handleUpload = () => {
    if (!title || !selectedMatch || !file) {
      const missing = [];
      if (!title) missing.push("title");
      if (!selectedMatch) missing.push("recipient");
      if (!file) missing.push("file");

      setError("Please fill in all required fields");
      toast.error("Missing required fields", {
        description: `Please provide: ${missing.join(", ")}`,
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setUploadStatus("Preparing upload...");

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        const newProgress = prev + 5;

        if (newProgress < 30) {
          setUploadStatus("Preparing upload...");
        } else if (newProgress < 70) {
          setUploadStatus("Uploading file...");
        } else if (newProgress < 100) {
          setUploadStatus("Almost done...");
        }

        if (newProgress >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          setUploadComplete(true);
          setUploadStatus("Upload complete – 100%");
          toast.success("Upload complete!", {
            description: "Your content is now available to your learner",
          });
          setTimeout(() => {
            navigate("/app/content");
          }, 2000);
          return 100;
        }
        return newProgress;
      });
    }, 150);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const validateTitle = () => {
    if (!title.trim()) {
      setFieldErrors(prev => ({ ...prev, title: "Title is required" }));
      return false;
    }
    setFieldErrors(prev => ({ ...prev, title: "" }));
    return true;
  };

  const validateMatch = () => {
    if (!selectedMatch) {
      setFieldErrors(prev => ({ ...prev, match: "Please select a recipient" }));
      return false;
    }
    setFieldErrors(prev => ({ ...prev, match: "" }));
    return true;
  };

  const validateFile = () => {
    if (!file) {
      setFieldErrors(prev => ({ ...prev, file: "Please select a file to upload" }));
      return false;
    }
    setFieldErrors(prev => ({ ...prev, file: "" }));
    return true;
  };

  if (uploadComplete) {
    return (
      <div className="max-w-4xl mx-auto p-4 pb-20">
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-semibold mb-2">Upload Complete!</h2>
          <p className="text-gray-600 mb-4">
            Your content has been successfully uploaded and is now available to your matched learner
          </p>
          <p className="text-sm text-gray-500">Redirecting to content library...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 pb-20">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate("/app/content")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Content
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h1 className="text-2xl font-semibold mb-6">Upload Learning Content</h1>

        <div className="space-y-6">
          {error && (
            <div className="flex items-start justify-between gap-3 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <p>{error}</p>
              </div>
              {showRetry && (
                <button
                  onClick={handleRetry}
                  className="flex items-center gap-1 bg-red-600 text-white px-3 py-1 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium flex-shrink-0"
                >
                  <RotateCcw className="w-4 h-4" />
                  Retry
                </button>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Content Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (e.target.value.trim()) {
                  setFieldErrors(prev => ({ ...prev, title: "" }));
                } else {
                  setFieldErrors(prev => ({ ...prev, title: "Title is required" }));
                }
              }}
              onBlur={validateTitle}
              className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                fieldErrors.title
                  ? "border-red-500 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
              placeholder="e.g., Introduction to React Hooks"
              disabled={isUploading}
            />
            {fieldErrors.title && (
              <p className="mt-1 text-sm text-red-600">{fieldErrors.title}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Share with <span className="text-red-500">*</span>
            </label>
            <div onBlur={validateMatch}>
              <SearchableSelect
                options={matchOptions}
                value={selectedMatch ? matches.find(m => m.id === selectedMatch)?.name + " - " + matches.find(m => m.id === selectedMatch)?.skill : ""}
                onChange={(value) => {
                  const match = matches.find(m => `${m.name} - ${m.skill}` === value);
                  setSelectedMatch(match?.id || "");
                  setFieldErrors(prev => ({ ...prev, match: "" }));
                }}
                placeholder="Select a confirmed match"
                disabled={isUploading}
              />
            </div>
            {fieldErrors.match && (
              <p className="mt-1 text-sm text-red-600">{fieldErrors.match}</p>
            )}
            {selectedMatch && !fieldErrors.match && (
              <p className="mt-2 text-sm text-green-700 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                Sharing with {matches.find(m => m.id === selectedMatch)?.name}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Content File <span className="text-red-500">*</span>
            </label>
            {!file ? (
              <div className={`border-2 border-dashed rounded-lg p-8 text-center hover:border-blue-500 transition-colors ${
                fieldErrors.file ? "border-red-500" : "border-gray-300"
              }`}>
                <label className="cursor-pointer">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-700 font-medium mb-1">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-sm text-gray-500">PDF, Video, Images, Documents, Notes, Assignments (max 500 MB)</p>
                  <input
                    type="file"
                    onChange={(e) => {
                      handleFileSelect(e);
                      setFieldErrors(prev => ({ ...prev, file: "" }));
                    }}
                    onBlur={validateFile}
                    className="hidden"
                    disabled={isUploading}
                  />
                </label>
              </div>
            ) : (
              <div className="border border-gray-300 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <FileVideo className="w-10 h-10 text-blue-600 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{file.name}</p>
                    <p className="text-sm text-gray-600">{formatFileSize(file.size)}</p>
                  </div>
                  {!isUploading && (
                    <button
                      onClick={() => setFile(null)}
                      className="text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
                {isUploading && (
                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-700 font-medium">{uploadStatus}</span>
                      <span className="text-sm font-bold text-blue-600">{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-300 flex items-center justify-center"
                        style={{ width: `${uploadProgress}%` }}
                      >
                        {uploadProgress > 10 && (
                          <span className="text-xs text-white font-bold">{uploadProgress}%</span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            {fieldErrors.file && (
              <p className="mt-1 text-sm text-red-600">{fieldErrors.file}</p>
            )}
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>Security Notice:</strong> Your content will be protected and only accessible to the selected matched learner through secure, time-limited links. The video cannot be downloaded by learners.
            </p>
          </div>

          <button
            onClick={handleUpload}
            disabled={!title || !selectedMatch || !file || isUploading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Uploading {uploadProgress}%...
              </>
            ) : (
              <>
                <Upload className="w-5 h-5" />
                Upload Content
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
