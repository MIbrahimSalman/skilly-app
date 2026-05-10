import { useState } from "react";
import { Link } from "react-router";
import { Play, Upload, Lock, Calendar, FileVideo, Trash2, RotateCcw, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export function ContentLibrary() {
  const [activeTab, setActiveTab] = useState<"library" | "trash">("library");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);
  const [showRestoreConfirm, setShowRestoreConfirm] = useState<number | null>(null);

  const [myUploads, setMyUploads] = useState([
    {
      id: 1,
      title: "Introduction to React Hooks",
      uploadDate: "2026-04-20",
      size: "125 MB",
      duration: "45:30",
      thumbnail: null,
      views: 3,
    },
    {
      id: 2,
      title: "Building a REST API with Node.js",
      uploadDate: "2026-04-18",
      size: "230 MB",
      duration: "1:15:20",
      thumbnail: null,
      views: 2,
    },
  ]);

  const [trashedContent, setTrashedContent] = useState([
    {
      id: 3,
      title: "Advanced JavaScript Patterns",
      uploadDate: "2026-04-10",
      size: "180 MB",
      duration: "58:20",
      thumbnail: null,
      views: 5,
      deletedDate: "2026-04-25",
      daysRemaining: 25,
    },
  ]);

  const handleMoveToTrash = (contentId: number) => {
    const content = myUploads.find(c => c.id === contentId);
    if (!content) return;

    const deletedDate = new Date().toISOString().split('T')[0];
    const trashedItem = {
      ...content,
      deletedDate,
      daysRemaining: 30,
    };

    setMyUploads(myUploads.filter(c => c.id !== contentId));
    setTrashedContent([...trashedContent, trashedItem]);
    setShowDeleteConfirm(null);

    toast.success("Moved to trash", {
      description: "Content will be permanently deleted in 30 days",
      action: {
        label: "UNDO",
        onClick: () => {
          setTrashedContent(trashedContent.filter(c => c.id !== contentId));
          setMyUploads([...myUploads, content]);
          toast.success("Restored from trash");
        },
      },
    });
  };

  const handleRestore = (contentId: number) => {
    const content = trashedContent.find(c => c.id === contentId);
    if (!content) return;

    const { deletedDate, daysRemaining, ...originalContent } = content;

    setTrashedContent(trashedContent.filter(c => c.id !== contentId));
    setMyUploads([...myUploads, originalContent]);
    setShowRestoreConfirm(null);

    toast.success("Content restored", {
      description: `${content.title} has been restored to your library`,
    });
  };

  const handlePermanentDelete = (contentId: number) => {
    const content = trashedContent.find(c => c.id === contentId);
    setTrashedContent(trashedContent.filter(c => c.id !== contentId));

    toast.success("Permanently deleted", {
      description: `${content?.title} has been permanently removed`,
    });
  };

  const availableContent = [
    {
      id: 1,
      title: "Python Basics - Variables and Data Types",
      teacher: "Sarah Chen",
      avatar: "SC",
      uploadDate: "2026-04-22",
      duration: "38:15",
      thumbnail: null,
      watched: false,
    },
    {
      id: 2,
      title: "Python Control Flow - Loops and Conditionals",
      teacher: "Sarah Chen",
      avatar: "SC",
      uploadDate: "2026-04-19",
      duration: "42:50",
      thumbnail: null,
      watched: true,
    },
    {
      id: 3,
      title: "Guitar Chord Progressions for Beginners",
      teacher: "James Wilson",
      avatar: "JW",
      uploadDate: "2026-04-15",
      duration: "28:45",
      thumbnail: null,
      watched: false,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto p-4 pb-20">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Content Library</h1>
        <Link
          to="/app/content/upload"
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Upload className="w-4 h-4" />
          Upload Content
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab("library")}
          className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all ${
            activeTab === "library"
              ? "bg-blue-600 text-white shadow-md"
              : "bg-white border-2 border-gray-200 text-gray-700 hover:bg-gray-50"
          }`}
        >
          My Library
        </button>
        <button
          onClick={() => setActiveTab("trash")}
          className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all relative ${
            activeTab === "trash"
              ? "bg-red-600 text-white shadow-md"
              : "bg-white border-2 border-gray-200 text-gray-700 hover:bg-gray-50"
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <Trash2 className="w-4 h-4" />
            Trash
            {trashedContent.length > 0 && (
              <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                {trashedContent.length}
              </span>
            )}
          </div>
        </button>
      </div>

      {activeTab === "library" ? (
        <>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-2">
              <Lock className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">Content Security</p>
                <p>All content is protected and only accessible to your confirmed learning partners. Videos are served through secure, time-limited links and cannot be downloaded.</p>
              </div>
            </div>
          </div>

          <div className="mb-6">
        <h2 className="font-semibold mb-3">My Uploads ({myUploads.length})</h2>
        {myUploads.length > 0 ? (
          <div className="space-y-3">
            {myUploads.map((content) => (
              <div key={content.id} className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex items-start gap-3">
                  <div className="w-24 h-16 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FileVideo className="w-8 h-8 text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium mb-1">{content.title}</h3>
                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {new Date(content.uploadDate).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </div>
                      <span>{content.duration}</span>
                      <span>{content.size}</span>
                    </div>
                    <p className="text-sm text-gray-600">{content.views} view{content.views !== 1 ? "s" : ""}</p>
                  </div>
                  <button
                    onClick={() => setShowDeleteConfirm(content.id)}
                    className="flex items-center gap-1 text-red-600 hover:text-red-700 text-sm font-medium"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
            <Upload className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600 mb-4">You haven't uploaded any content yet</p>
            <Link
              to="/app/content/upload"
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Upload Your First Video
            </Link>
          </div>
        )}
      </div>

      <div className="mb-6">
        <h2 className="font-semibold mb-3">Available from Your Teachers ({availableContent.length})</h2>
        {availableContent.length > 0 ? (
          <div className="space-y-3">
            {availableContent.map((content) => (
              <div
                key={content.id}
                className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <div className="relative w-32 h-20 bg-gray-900 rounded-lg flex items-center justify-center flex-shrink-0 group">
                    <FileVideo className="w-10 h-10 text-gray-600" />
                    <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play className="w-10 h-10 text-white" />
                    </div>
                    <span className="absolute bottom-1 right-1 bg-black/75 text-white text-xs px-1.5 py-0.5 rounded">
                      {content.duration}
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start gap-2 mb-1">
                      <h3 className="font-medium flex-1">{content.title}</h3>
                      {content.watched && (
                        <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">
                          Watched
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xs font-semibold">
                        {content.avatar}
                      </div>
                      <p className="text-sm text-gray-600">{content.teacher}</p>
                    </div>
                    <p className="text-sm text-gray-600">
                      Uploaded {new Date(content.uploadDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
            <FileVideo className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600">No content available yet</p>
          </div>
        )}
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-yellow-800">
                <p className="font-medium mb-1">30-Day Recovery Window</p>
                <p>Deleted content will be permanently removed after 30 days. You can restore items from trash at any time before then.</p>
              </div>
            </div>
          </div>

          {trashedContent.length > 0 ? (
            <div className="space-y-3">
              {trashedContent.map((content) => (
                <div key={content.id} className="bg-white rounded-xl border-2 border-red-200 p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-24 h-16 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0 opacity-50">
                      <FileVideo className="w-8 h-8 text-gray-400" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium mb-1 text-gray-700">{content.title}</h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          Deleted {new Date(content.deletedDate).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}
                        </div>
                        <span className="text-red-600 font-medium">
                          {content.daysRemaining} days remaining
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>{content.duration}</span>
                        <span>{content.size}</span>
                        <span>{content.views} views</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => setShowRestoreConfirm(content.id)}
                        className="flex items-center gap-1 bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Restore
                      </button>
                      <button
                        onClick={() => handlePermanentDelete(content.id)}
                        className="flex items-center gap-1 border-2 border-red-300 text-red-700 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors text-sm font-medium"
                      >
                        Delete Forever
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <Trash2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Trash is empty</h3>
              <p className="text-gray-600">Deleted content will appear here</p>
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm !== null && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowDeleteConfirm(null);
          }}
        >
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <Trash2 className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Move to Trash?</h3>
                <p className="text-sm text-gray-600">You can restore this within 30 days</p>
              </div>
            </div>

            <p className="text-gray-700 mb-6">
              This content will be moved to trash and automatically deleted after 30 days. You can restore it at any time before then.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-all font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => handleMoveToTrash(showDeleteConfirm)}
                className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 transition-all font-bold"
              >
                Move to Trash
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Restore Confirmation Dialog */}
      {showRestoreConfirm !== null && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowRestoreConfirm(null);
          }}
        >
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <RotateCcw className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Restore Content?</h3>
                <p className="text-sm text-gray-600">Move back to your library</p>
              </div>
            </div>

            <p className="text-gray-700 mb-6">
              This content will be restored to your library and will be accessible to your learning partners again.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setShowRestoreConfirm(null)}
                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-all font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => handleRestore(showRestoreConfirm)}
                className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-all font-bold"
              >
                Restore
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
