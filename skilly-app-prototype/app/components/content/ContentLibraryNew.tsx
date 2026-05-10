import { useState } from "react";
import { Link } from "react-router";
import { Play, Upload, Calendar, FileVideo, X, AlertTriangle, Search, ArrowUpDown, Trash2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { ScrollToTop } from "../ui/ScrollToTop";

export function ContentLibrary() {
  const [activeTab, setActiveTab] = useState<"my-uploads" | "available" | "trash">("my-uploads");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [sortBy, setSortBy] = useState<"newest" | "highest-rated" | "most-popular">("newest");
  const [contentToDelete, setContentToDelete] = useState<number | null>(null);
  const [showRestoreConfirm, setShowRestoreConfirm] = useState<number | null>(null);

  const categories = ["All Categories", "Programming", "Language", "Music", "Creative", "Other"];

  const [myUploads, setMyUploads] = useState([
    {
      id: 1,
      title: "Introduction to React Hooks",
      uploadDate: "2026-04-20",
      size: "125 MB",
      duration: "45:30",
      category: "Programming",
      thumbnail: null,
      views: 3,
    },
    {
      id: 2,
      title: "Building a REST API with Node.js",
      uploadDate: "2026-04-18",
      size: "230 MB",
      duration: "1:15:20",
      category: "Programming",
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
      category: "Programming",
      thumbnail: null,
      views: 5,
      deletedDate: "2026-04-25",
      daysRemaining: 25,
    },
  ]);

  const availableContent = [
    {
      id: 1,
      title: "Python Basics - Variables and Data Types",
      teacher: "Sarah Chen",
      avatar: "SC",
      uploadDate: "2026-04-22",
      duration: "38:15",
      category: "Programming",
      thumbnail: null,
      watched: false,
      rating: 4.8,
      views: 245,
    },
    {
      id: 2,
      title: "Python Control Flow - Loops and Conditionals",
      teacher: "Sarah Chen",
      avatar: "SC",
      uploadDate: "2026-04-19",
      duration: "42:50",
      category: "Programming",
      thumbnail: null,
      watched: true,
      rating: 4.9,
      views: 312,
    },
    {
      id: 3,
      title: "Guitar Chord Progressions for Beginners",
      teacher: "James Wilson",
      avatar: "JW",
      uploadDate: "2026-04-15",
      duration: "28:45",
      category: "Music",
      thumbnail: null,
      watched: false,
      rating: 4.5,
      views: 156,
    },
  ];

  const handleDeleteContent = () => {
    if (contentToDelete === null) return;

    const content = myUploads.find(c => c.id === contentToDelete);
    if (!content) return;

    const deletedDate = new Date().toISOString().split('T')[0];
    const trashedItem = {
      ...content,
      deletedDate,
      daysRemaining: 30,
    };

    setMyUploads(myUploads.filter(c => c.id !== contentToDelete));
    setTrashedContent([...trashedContent, trashedItem]);
    setContentToDelete(null);

    toast.success("Moved to trash", {
      description: "Content will be permanently deleted in 30 days",
      action: {
        label: "UNDO",
        onClick: () => {
          setTrashedContent(trashedContent.filter(c => c.id === contentToDelete));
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

  const filteredMyUploads = myUploads.filter(content => {
    const matchesSearch = searchQuery === "" || content.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All Categories" || content.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredAvailableContent = availableContent
    .filter(content => {
      const matchesSearch = searchQuery === "" || content.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "All Categories" || content.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime();
      } else if (sortBy === "highest-rated") {
        return (b.rating || 0) - (a.rating || 0);
      } else if (sortBy === "most-popular") {
        return (b.views || 0) - (a.views || 0);
      }
      return 0;
    });

  return (
    <>
      <ScrollToTop />
      <div className="max-w-4xl mx-auto p-4 pb-20">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">Content Library</h1>
          <Link
            to="/app/content/upload"
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-all font-bold shadow-md hover:shadow-lg"
          >
            <Upload className="w-4 h-4" />
            Upload Content
          </Link>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-2">
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">Content Security</p>
              <p>All content is protected and only accessible to your confirmed learning partners. Videos are served through secure, time-limited links and cannot be downloaded.</p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-xl border border-gray-200 mb-4">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => {
                setActiveTab("my-uploads");
                setSearchQuery("");
                setSelectedCategory("All Categories");
              }}
              className={`flex-1 px-4 py-4 font-semibold transition-colors relative ${
                activeTab === "my-uploads"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              My Uploads ({myUploads.length})
            </button>
            <button
              onClick={() => {
                setActiveTab("available");
                setSearchQuery("");
                setSelectedCategory("All Categories");
              }}
              className={`flex-1 px-4 py-4 font-semibold transition-colors relative ${
                activeTab === "available"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              Available ({availableContent.length})
            </button>
            <button
              onClick={() => {
                setActiveTab("trash");
                setSearchQuery("");
                setSelectedCategory("All Categories");
              }}
              className={`flex-1 px-4 py-4 font-semibold transition-colors relative ${
                activeTab === "trash"
                  ? "text-red-600 border-b-2 border-red-600"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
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

          {/* Search and Filter */}
          <div className="p-4 border-b border-gray-200 bg-gray-50">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Search by title..."
                />
              </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white font-medium"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "newest" | "highest-rated" | "most-popular")}
                className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white font-medium flex items-center gap-2"
              >
                <option value="newest">Newest</option>
                <option value="highest-rated">Highest Rated</option>
                <option value="most-popular">Most Popular</option>
              </select>
            </div>
            {(searchQuery || selectedCategory !== "All Categories") && (
              <div className="flex items-center gap-2 mt-3">
                <span className="text-sm text-gray-600">
                  {activeTab === "my-uploads"
                    ? `${filteredMyUploads.length} result(s)`
                    : `${filteredAvailableContent.length} result(s)`}
                </span>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("All Categories");
                  }}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>

          {/* Content Area */}
          <div className="p-4">
            {activeTab === "trash" ? (
              <>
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
                  <div className="text-center py-12">
                    <Trash2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Trash is empty</h3>
                    <p className="text-gray-600">Deleted content will appear here</p>
                  </div>
                )}
              </>
            ) : activeTab === "my-uploads" ? (
              filteredMyUploads.length > 0 ? (
                <div className="space-y-3">
                  {filteredMyUploads.map((content) => (
                    <div key={content.id} className="bg-gray-50 rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start gap-3">
                        <div className="w-24 h-16 bg-gray-300 rounded-lg flex items-center justify-center flex-shrink-0">
                          <FileVideo className="w-8 h-8 text-gray-500" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-medium mb-1">{content.title}</h3>
                          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 mb-2">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {new Date(content.uploadDate).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                              })}
                            </div>
                            <span>{content.duration}</span>
                            <span>{content.size}</span>
                            <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full font-medium">
                              {content.category}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">{content.views} view{content.views !== 1 ? "s" : ""}</p>
                        </div>
                        <button
                          onClick={() => setContentToDelete(content.id)}
                          className="text-red-600 hover:text-red-700 active:text-red-800 text-sm font-bold px-3 py-1.5 hover:bg-red-50 rounded-lg transition-all"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Upload className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {searchQuery || selectedCategory !== "All Categories"
                      ? "No uploads found"
                      : "No content uploaded yet"}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {searchQuery || selectedCategory !== "All Categories"
                      ? "Try adjusting your search or filters"
                      : "Upload your first video to share with your learners"}
                  </p>
                  {!(searchQuery || selectedCategory !== "All Categories") && (
                    <Link
                      to="/app/content/upload"
                      className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-bold"
                    >
                      Upload Your First Video
                    </Link>
                  )}
                </div>
              )
            ) : (
              filteredAvailableContent.length > 0 ? (
                <div className="space-y-3">
                  {filteredAvailableContent.map((content) => (
                    <div
                      key={content.id}
                      className="bg-gray-50 rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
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
                              <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full font-medium">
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
                          <div className="flex items-center gap-2">
                            <p className="text-sm text-gray-600">
                              Uploaded {new Date(content.uploadDate).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                              })}
                            </p>
                            <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded-full font-medium">
                              {content.category}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <FileVideo className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {searchQuery || selectedCategory !== "All Categories"
                      ? "No content found"
                      : "No content available yet"}
                  </h3>
                  <p className="text-gray-600">
                    {searchQuery || selectedCategory !== "All Categories"
                      ? "Try adjusting your search or filters"
                      : "Your teachers haven't uploaded any content yet"}
                  </p>
                </div>
              )
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {contentToDelete !== null && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setContentToDelete(null);
          }}
        >
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-red-600">Delete Content?</h3>
                <p className="text-sm text-gray-600">This action cannot be undone</p>
              </div>
            </div>

            <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-red-900 font-semibold mb-2">Warning:</p>
              <ul className="text-sm text-red-800 space-y-1 list-disc list-inside">
                <li>This content will be permanently deleted</li>
                <li>Your learners will lose access immediately</li>
                <li>All viewing statistics will be lost</li>
                <li>This action cannot be reversed</li>
              </ul>
            </div>

            <p className="text-gray-700 mb-6">
              Are you sure you want to delete <strong>"{myUploads.find(c => c.id === contentToDelete)?.title}"</strong>?
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setContentToDelete(null)}
                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-all font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteContent}
                className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 active:bg-red-800 transition-all font-bold shadow-md hover:shadow-lg flex items-center justify-center gap-2"
              >
                <X className="w-5 h-5" />
                Delete Content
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
    </>
  );
}
