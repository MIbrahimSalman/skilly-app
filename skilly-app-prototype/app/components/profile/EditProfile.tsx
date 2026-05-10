import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Plus, X, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { SearchableSelect } from "../ui/SearchableSelect";
import { ScrollToTop } from "../ui/ScrollToTop";

export function EditProfile() {
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const [profile, setProfile] = useState({
    name: "Alex Martinez",
    bio: "Passionate learner and teacher. Love exploring new skills and helping others grow. Always looking for meaningful exchanges!",
    location: "Los Angeles, CA",
  });

  const [offeredSkills, setOfferedSkills] = useState([
    {
      title: "Web Development",
      category: "Programming",
      proficiency: "Advanced",
      description: "Full-stack web development with React, Node.js, and databases",
    },
    {
      title: "Photography",
      category: "Creative",
      proficiency: "Intermediate",
      description: "Portrait and landscape photography, photo editing",
    },
  ]);

  const [wantedSkills, setWantedSkills] = useState([
    { title: "Piano", category: "Music" },
    { title: "Cooking", category: "Culinary" },
  ]);

  const [newSkillOffer, setNewSkillOffer] = useState({
    title: "",
    category: "",
    proficiency: "Beginner",
    description: "",
  });

  const [newSkillWant, setNewSkillWant] = useState({ title: "", category: "" });
  const [showAddOffer, setShowAddOffer] = useState(false);
  const [showAddWant, setShowAddWant] = useState(false);

  const categories = [
    "Programming",
    "Language",
    "Music",
    "Creative",
    "Culinary",
    "Sports",
    "Business",
    "Other",
  ];

  const proficiencyLevels = ["Beginner", "Intermediate", "Advanced"];

  const [skillToDelete, setSkillToDelete] = useState<{type: 'offer' | 'want', index: number} | null>(null);

  const handleAddSkillOffer = () => {
    if (!newSkillOffer.title || !newSkillOffer.category || !newSkillOffer.description) {
      toast.error("Missing required fields", {
        description: "Please fill in all fields before adding the skill",
      });
      return;
    }

    if (newSkillOffer.description.length > 200) {
      toast.error("Description too long", {
        description: "Please keep the description under 200 characters",
      });
      return;
    }

    setOfferedSkills([...offeredSkills, newSkillOffer]);
    setNewSkillOffer({ title: "", category: "", proficiency: "Beginner", description: "" });
    setShowAddOffer(false);
    toast.success("Skill added!", {
      description: `${newSkillOffer.title} has been added to your offered skills`,
    });
  };

  const handleAddSkillWant = () => {
    if (!newSkillWant.title || !newSkillWant.category) {
      toast.error("Missing required fields", {
        description: "Please fill in both title and category",
      });
      return;
    }

    setWantedSkills([...wantedSkills, newSkillWant]);
    setNewSkillWant({ title: "", category: "" });
    setShowAddWant(false);
    toast.success("Skill added!", {
      description: `${newSkillWant.title} has been added to skills you want to learn`,
    });
  };

  const handleDeleteSkill = () => {
    if (!skillToDelete) return;

    if (skillToDelete.type === 'offer') {
      const skill = offeredSkills[skillToDelete.index];
      setOfferedSkills(offeredSkills.filter((_, i) => i !== skillToDelete.index));
      toast.success("Skill removed", {
        description: `${skill.title} has been removed from your offered skills`,
      });
    } else {
      const skill = wantedSkills[skillToDelete.index];
      setWantedSkills(wantedSkills.filter((_, i) => i !== skillToDelete.index));
      toast.success("Skill removed", {
        description: `${skill.title} has been removed from wanted skills`,
      });
    }
    setSkillToDelete(null);
  };

  const handleSave = () => {
    if (!profile.name.trim()) {
      toast.error("Name is required", {
        description: "Please enter your display name",
      });
      return;
    }

    if (profile.bio.length > 300) {
      toast.error("Bio too long", {
        description: "Please keep your bio under 300 characters",
      });
      return;
    }

    if (offeredSkills.length === 0) {
      toast.warning("No skills offered", {
        description: "Consider adding at least one skill you can teach",
      });
    }

    setIsSaving(true);
    toast.loading("Saving your profile...", { id: "save-profile" });

    setTimeout(() => {
      setIsSaving(false);
      setShowSuccess(true);
      toast.success("Profile saved successfully!", {
        id: "save-profile",
        description: "Your changes have been saved",
      });

      setTimeout(() => {
        setShowSuccess(false);
        navigate("/app/profile");
      }, 1500);
    }, 1000);
  };

  const bioCharsLeft = 300 - profile.bio.length;
  const descCharsLeft = 200 - newSkillOffer.description.length;

  return (
    <>
      <ScrollToTop />
      <div className="max-w-4xl mx-auto p-4 pb-20">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate("/app/profile")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Profile
        </button>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Saving...
            </>
          ) : showSuccess ? (
            <>
              <CheckCircle2 className="w-5 h-5" />
              Saved!
            </>
          ) : (
            "Save Changes"
          )}
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
        <h2 className="font-semibold mb-4">Personal Information</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Display Name</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
            <input
              type="text"
              value={profile.location}
              onChange={(e) => setProfile({ ...profile, location: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="City, State/Country"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bio (max 300 characters)
            </label>
            <textarea
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Tell others about yourself..."
            />
            <div className="flex items-center justify-between mt-1">
              <p className="text-xs text-gray-500">
                Describe your interests, experience, and what you're looking for
              </p>
              <p
                className={`text-sm ${
                  bioCharsLeft < 0
                    ? "text-red-600"
                    : bioCharsLeft < 50
                    ? "text-yellow-600"
                    : "text-gray-500"
                }`}
              >
                {bioCharsLeft} characters remaining
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Skills I Offer</h2>
          <button
            onClick={() => setShowAddOffer(true)}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            Add Skill
          </button>
        </div>

        {showAddOffer && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-sm">Add New Skill</h3>
              <button
                onClick={() => setShowAddOffer(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <input
                type="text"
                value={newSkillOffer.title}
                onChange={(e) => setNewSkillOffer({ ...newSkillOffer, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Skill title (e.g., Python Programming)"
              />
              <div className="grid grid-cols-2 gap-3">
                <SearchableSelect
                  options={categories}
                  value={newSkillOffer.category}
                  onChange={(value) => setNewSkillOffer({ ...newSkillOffer, category: value })}
                  placeholder="Select category"
                />
                <SearchableSelect
                  options={proficiencyLevels}
                  value={newSkillOffer.proficiency}
                  onChange={(value) => setNewSkillOffer({ ...newSkillOffer, proficiency: value })}
                  placeholder="Proficiency level"
                />
              </div>
              <textarea
                value={newSkillOffer.description}
                onChange={(e) =>
                  setNewSkillOffer({ ...newSkillOffer, description: e.target.value })
                }
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Brief description of your expertise..."
              />
              <p
                className={`text-xs ${
                  descCharsLeft < 0 ? "text-red-600" : "text-gray-500"
                } text-right`}
              >
                {descCharsLeft} characters remaining
              </p>
              <button
                onClick={handleAddSkillOffer}
                disabled={
                  !newSkillOffer.title ||
                  !newSkillOffer.category ||
                  !newSkillOffer.description ||
                  descCharsLeft < 0
                }
                className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add Skill
              </button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {offeredSkills.map((skill, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-medium">{skill.title}</h3>
                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                      {skill.proficiency}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{skill.category}</p>
                  <p className="text-sm text-gray-700">{skill.description}</p>
                </div>
                <button
                  onClick={() => setSkillToDelete({type: 'offer', index})}
                  className="text-gray-400 hover:text-red-600 active:text-red-700 transition-colors"
                  title="Remove skill"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Skills I Want to Learn</h2>
          <button
            onClick={() => setShowAddWant(true)}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            Add Skill
          </button>
        </div>

        {showAddWant && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-sm">Add Skill to Learn</h3>
              <button
                onClick={() => setShowAddWant(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <input
                type="text"
                value={newSkillWant.title}
                onChange={(e) => setNewSkillWant({ ...newSkillWant, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Skill you want to learn"
              />
              <SearchableSelect
                options={categories}
                value={newSkillWant.category}
                onChange={(value) => setNewSkillWant({ ...newSkillWant, category: value })}
                placeholder="Select category"
              />
              <button
                onClick={handleAddSkillWant}
                disabled={!newSkillWant.title || !newSkillWant.category}
                className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add Skill
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          {wantedSkills.map((skill, index) => (
            <div
              key={index}
              className="flex items-center gap-2 bg-gray-100 px-3 py-2 rounded-lg group hover:bg-gray-200 transition-colors"
            >
              <div>
                <p className="font-medium text-sm">{skill.title}</p>
                <p className="text-xs text-gray-600">{skill.category}</p>
              </div>
              <button
                onClick={() => setSkillToDelete({type: 'want', index})}
                className="text-gray-400 group-hover:text-red-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>

    {skillToDelete && (
      <div
        className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
        onClick={(e) => {
          if (e.target === e.currentTarget) setSkillToDelete(null);
        }}
      >
        <div className="bg-white rounded-xl max-w-md w-full p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Remove Skill?</h3>
              <p className="text-sm text-gray-600">This action cannot be undone</p>
            </div>
          </div>

          <p className="text-gray-700 mb-6">
            Are you sure you want to remove <strong>
              {skillToDelete.type === 'offer'
                ? offeredSkills[skillToDelete.index]?.title
                : wantedSkills[skillToDelete.index]?.title}
            </strong> from your {skillToDelete.type === 'offer' ? 'offered skills' : 'wanted skills'}?
          </p>

          <div className="flex gap-3">
            <button
              onClick={() => setSkillToDelete(null)}
              className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-all font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleDeleteSkill}
              className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 active:bg-red-800 transition-all font-bold shadow-md hover:shadow-lg"
            >
              Remove Skill
            </button>
          </div>
        </div>
      </div>
    )}
  </>
  );
}
