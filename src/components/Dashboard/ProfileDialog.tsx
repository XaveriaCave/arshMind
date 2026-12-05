import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { UserProfile } from "../../types";
import { ARCHETYPES } from "../../constants";
import { X, Lock, Check, Loader2, User } from "lucide-react";

interface ProfileDialogProps {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  userEmail: string;
  onSave: (fields: Partial<UserProfile>) => Promise<void>;
}

export default function ProfileDialog({
  open,
  onClose,
  profile,
  userEmail,
  onSave,
}: ProfileDialogProps) {
  const [name, setName] = useState(profile.name || "");
  const [age, setAge] = useState(profile.age ? String(profile.age) : "");
  const [jobTitle, setJobTitle] = useState(profile.jobTitle || "");
  const [city, setCity] = useState(profile.city || "");
  const [phone, setPhone] = useState(profile.phone || "");
  const [bio, setBio] = useState(profile.bio || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Sync form fields whenever dialog opens or profile updates
  useEffect(() => {
    if (open) {
      setName(profile.name || "");
      setAge(profile.age !== undefined && profile.age !== null ? String(profile.age) : "");
      setJobTitle(profile.jobTitle || "");
      setCity(profile.city || "");
      setPhone(profile.phone || "");
      setBio(profile.bio || "");
      setError(null);
      setSavedSuccess(false);
    }
  }, [open, profile]);

  const archetype = ARCHETYPES.find((a) => a.id === profile.archetype);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Name cannot be empty.");
      return;
    }

    const parsedAge = age.trim() === "" ? undefined : Number(age);
    if (parsedAge !== undefined && (Number.isNaN(parsedAge) || parsedAge < 16 || parsedAge > 70)) {
      setError("Age must be between 16 and 70.");
      return;
    }

    setSaving(true);
    setError(null);
    setSavedSuccess(false);

    try {
      const updates: Partial<UserProfile> = {
        name: trimmedName,
        jobTitle: jobTitle.trim(),
        city: city.trim(),
        phone: phone.trim(),
        bio: bio.trim(),
      };
      if (parsedAge !== undefined) {
        updates.age = parsedAge;
      }

      await onSave(updates);
      setSavedSuccess(true);
      setTimeout(() => {
        onClose();
      }, 700);
    } catch (err: any) {
      setError(err?.message || "Failed to save profile details.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#0F1115] border-geom border-emerald-500/30 w-full max-w-md max-h-[90vh] flex flex-col shadow-[0_20px_60px_rgba(0,0,0,0.7)] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-base">
                  {archetype?.emoji || <User size={16} className="text-emerald-500" />}
                </div>
                <div>
                  <div className="text-[8px] font-mono text-emerald-500 uppercase tracking-widest">
                    // OPERATIVE_IDENTITY
                  </div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                    Profile Details
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 hud-clickable-pill text-slate-400 hover:text-white"
                title="Close"
              >
                <X size={14} />
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4 custom-scrollbar">
              {error && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-500 text-[10px] font-mono uppercase tracking-wider">
                  // {error}
                </div>
              )}
              {savedSuccess && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-[10px] font-mono uppercase tracking-wider flex items-center gap-2">
                  <Check size={12} /> Profile synced successfully
                </div>
              )}

              {/* Non-editable Email */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-widest text-slate-500">
                  <label>Email Address</label>
                  <span className="flex items-center gap-1 text-[8px] text-slate-500">
                    <Lock size={9} /> Non-editable
                  </span>
                </div>
                <input
                  type="email"
                  value={userEmail || "Not linked"}
                  readOnly
                  disabled
                  className="w-full bg-black/40 border border-white/10 px-3.5 py-2.5 text-xs font-mono text-slate-500 cursor-not-allowed opacity-75"
                />
              </div>

              {/* Name & Age */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="block text-[9px] font-mono uppercase tracking-widest text-slate-500">
                    Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    maxLength={100}
                    required
                    className="w-full bg-[#070708] border border-white/10 focus:border-emerald-500/50 px-3.5 py-2.5 text-xs font-mono text-white focus:outline-none transition-colors"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[9px] font-mono uppercase tracking-widest text-slate-500">
                    Age
                  </label>
                  <input
                    type="number"
                    min={16}
                    max={70}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="25"
                    className="w-full bg-[#070708] border border-white/10 focus:border-emerald-500/50 px-3.5 py-2.5 text-xs font-mono text-white focus:outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Profession & City */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-[9px] font-mono uppercase tracking-widest text-slate-500">
                    Profession
                  </label>
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g. Software Engineer"
                    className="w-full bg-[#070708] border border-white/10 focus:border-emerald-500/50 px-3.5 py-2.5 text-xs font-mono text-white focus:outline-none transition-colors"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[9px] font-mono uppercase tracking-widest text-slate-500">
                    City / Location
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Bangalore, IN"
                    className="w-full bg-[#070708] border border-white/10 focus:border-emerald-500/50 px-3.5 py-2.5 text-xs font-mono text-white focus:outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div className="space-y-1.5">
                <label className="block text-[9px] font-mono uppercase tracking-widest text-slate-500">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  maxLength={25}
                  className="w-full bg-[#070708] border border-white/10 focus:border-emerald-500/50 px-3.5 py-2.5 text-xs font-mono text-white focus:outline-none transition-colors"
                />
              </div>

              {/* Custom Bio */}
              <div className="space-y-1.5">
                <label className="block text-[9px] font-mono uppercase tracking-widest text-slate-500">
                  Custom Bio
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Share a short bio, career focus, or personal note..."
                  maxLength={400}
                  className="w-full bg-[#070708] border border-white/10 focus:border-emerald-500/50 px-3.5 py-2.5 text-xs font-mono text-white focus:outline-none transition-colors resize-none leading-relaxed"
                />
              </div>

              {/* Footer Actions */}
              <div className="pt-3 border-t border-white/10 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 hud-clickable-pill text-[9px] font-mono uppercase tracking-widest text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-mono font-bold text-[9px] uppercase tracking-widest transition-all flex items-center gap-2 cursor-pointer shadow-[0_4px_14px_rgba(16,185,129,0.25)]"
                >
                  {saving ? (
                    <>
                      <Loader2 size={11} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
