import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { UserProfile } from "../../types";
import { cn } from "../../lib/utils";
import {
  INDUSTRIES, EMPLOYMENT_TYPES, ASSETS, LOANS, GOALS,
  RISK_LEVELS, LOCATIONS, COMMITMENTS, URGENCY_LEVELS, EDUCATION_LEVELS
} from "../../constants";
import { Check, ChevronLeft, ChevronRight, Lock, AlertCircle } from "lucide-react";

// ── Mandatory field definitions per step ────────────────────────────────────
// Each entry is a profile key that must be provided to proceed.
const REQUIRED_PER_STEP: Record<
  number,
  { key: keyof UserProfile; label: string; allowZero?: boolean }[]
> = {
  1: [
    { key: "name", label: "Operative Name" },
    { key: "age", label: "Current Age" },
    { key: "city", label: "Location" },
    { key: "education", label: "Professional Education" },
    { key: "maritalStatus", label: "Social Matrix" },
  ],
  2: [
    { key: "jobTitle", label: "Primary Designation" },
    { key: "salary", label: "Base Compensation", allowZero: true },
    { key: "industry", label: "Sector" },
    { key: "employmentType", label: "Employment Protocol" },
  ],
  3: [
    { key: "takeHomeIncome", label: "Net Inflow (Monthly)", allowZero: true },
    { key: "monthlyExpenses", label: "Burn Rate (Monthly)", allowZero: true },
    { key: "monthlySavings", label: "Monthly Retention", allowZero: true },
  ],
  4: [],  // Assets optional
  5: [],  // Goals optional
  6: [
    { key: "riskLevel", label: "Risk Calibration" },
  ],
  7: [],  // Constraints optional
};

interface RangePreset {
  label: string;
  value: number;
  min: number;
  max: number;
}

const AGE_PRESETS: RangePreset[] = [
  { label: "18–22", value: 20, min: 16, max: 22 },
  { label: "23–27", value: 25, min: 23, max: 27 },
  { label: "28–34", value: 30, min: 28, max: 34 },
  { label: "35–44", value: 38, min: 35, max: 44 },
  { label: "45+", value: 48, min: 45, max: 70 },
];

const EXPERIENCE_PRESETS: RangePreset[] = [
  { label: "0 · Fresher", value: 0, min: 0, max: 0.99 },
  { label: "1–2 yrs", value: 1, min: 1, max: 2.99 },
  { label: "3–5 yrs", value: 4, min: 3, max: 5.99 },
  { label: "6–10 yrs", value: 8, min: 6, max: 10.99 },
  { label: "10+ yrs", value: 12, min: 11, max: Infinity },
];

const SAVINGS_PRESETS: RangePreset[] = [
  { label: "₹0", value: 0, min: 0, max: 0 },
  { label: "₹10K", value: 10000, min: 1, max: 19999 },
  { label: "₹25K", value: 25000, min: 20000, max: 49999 },
  { label: "₹50K", value: 50000, min: 50000, max: 99999 },
  { label: "₹1L+", value: 100000, min: 100000, max: Infinity },
];

const LIQUID_PRESETS: RangePreset[] = [
  { label: "₹0", value: 0, min: 0, max: 0 },
  { label: "₹50K", value: 50000, min: 1, max: 99999 },
  { label: "₹2L", value: 200000, min: 100000, max: 499999 },
  { label: "₹5L", value: 500000, min: 500000, max: 1499999 },
  { label: "₹15L+", value: 1500000, min: 1500000, max: Infinity },
];

const RUNWAY_PRESETS: RangePreset[] = [
  { label: "0 mo", value: 0, min: 0, max: 0 },
  { label: "1–3 mo", value: 2, min: 1, max: 3 },
  { label: "4–6 mo", value: 6, min: 4, max: 6 },
  { label: "7–12 mo", value: 9, min: 7, max: 12 },
  { label: "12+ mo", value: 18, min: 13, max: Infinity },
];

const DEPENDENTS_PRESETS: RangePreset[] = [
  { label: "0 · Solo", value: 0, min: 0, max: 0 },
  { label: "1", value: 1, min: 1, max: 1 },
  { label: "2", value: 2, min: 2, max: 2 },
  { label: "3", value: 3, min: 3, max: 3 },
  { label: "4+", value: 4, min: 4, max: Infinity },
];

const ZERO_PRESET: RangePreset[] = [
  { label: "₹0 · None", value: 0, min: 0, max: 0 },
];

// Employment types that trigger contextual fields
const SELF_EMPLOYMENT_TYPES = ["Self-employed", "Business owner", "Freelance"];
const FOUNDER_TYPES = ["Business owner"];
const FREELANCE_TYPES = ["Freelance"];

// Startup/business stage options
const STARTUP_STAGES = [
  "Idea / Pre-revenue",
  "MVP / Early Traction",
  "Seed Stage (₹0–₹50L ARR)",
  "Growth Stage (₹50L–₹5Cr ARR)",
  "Scale Stage (₹5Cr+ ARR)",
  "Profitable / Self-sustaining",
];

const TEAM_SIZES = [
  "Solo / Just me",
  "2–5 people",
  "6–15 people",
  "16–50 people",
  "50+ people",
];

const FREELANCE_DOMAINS = [
  "Design / Creative",
  "Development / Tech",
  "Content / Writing",
  "Marketing / SEO",
  "Consulting / Advisory",
  "Finance / Accounting",
  "Legal / Compliance",
  "Coaching / Training",
  "Other",
];

const FREELANCE_SCALES = [
  "Side income (< ₹20K/mo)",
  "Part-time (₹20K–₹60K/mo)",
  "Full-time (₹60K–₹2L/mo)",
  "High-ticket (₹2L+/mo)",
];

const BUSINESS_TYPES = [
  "Product / SaaS",
  "Service / Agency",
  "E-commerce / D2C",
  "Manufacturing",
  "Distribution / Trading",
  "Content / Media",
  "Consulting / Advisory",
  "Other",
];

// Extended UserProfile fields (added to types but stored in extraContext for now)
interface ExtendedProfile extends Partial<UserProfile> {
  startupStage?: string;
  teamSize?: string;
  businessType?: string;
  freelanceDomain?: string;
  freelanceScale?: string;
  monthlyRevenue?: number;
}

function isFieldEmpty(value: any, allowZero = false): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === "string" && value.trim() === "") return true;
  if (typeof value === "number") {
    if (Number.isNaN(value)) return true;
    if (!allowZero && value === 0) return true;
  }
  return false;
}

function parseNumericInput(raw: string, clampZero = true): number | undefined {
  if (raw.trim() === "") return undefined;
  const num = Number(raw);
  if (Number.isNaN(num)) return undefined;
  return clampZero && num < 0 ? 0 : num;
}

export default function Wizard({
  initialProfile,
  onComplete,
  onBack,
}: {
  initialProfile: Partial<UserProfile>;
  onComplete: (profile: UserProfile) => void;
  onBack: () => void;
}) {
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState<ExtendedProfile>({
    ...initialProfile,
    assets: (initialProfile as any).assets || [],
    loans: (initialProfile as any).loans || [],
    goals: (initialProfile as any).goals || [],
    commitments: (initialProfile as any).commitments || [],
  });
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const STEPS = [
    { id: 1, title: "Personal Base" },
    { id: 2, title: "Career Profile" },
    { id: 3, title: "Financial Status" },
    { id: 4, title: "Assets & Liabilities" },
    { id: 5, title: "Dreams & Goals" },
    { id: 6, title: "Risk DNA" },
    { id: 7, title: "Constraints" },
  ];

  const updateProfile = (updates: Partial<ExtendedProfile>) => {
    setProfile(prev => ({ ...prev, ...updates }));
    // Clear validation errors when user starts filling
    if (validationErrors.length > 0) setValidationErrors([]);
  };

  const toggleArrayItem = (field: keyof UserProfile, item: string) => {
    const current = (profile[field] as string[]) || [];
    if (current.includes(item)) {
      updateProfile({ [field]: current.filter(i => i !== item) });
    } else {
      updateProfile({ [field]: [...current, item] });
    }
  };

  // Validate required fields for current step
  const validateStep = (): string[] => {
    const required = REQUIRED_PER_STEP[step] || [];
    const missing: string[] = [];
    for (const field of required) {
      const val = (profile as any)[field.key];
      if (isFieldEmpty(val, field.allowZero)) {
        missing.push(field.label);
      } else if (field.key === "age" && (Number(val) < 16 || Number(val) > 70)) {
        missing.push("Current Age (16–70)");
      }
    }
    return missing;
  };

  const next = () => {
    const missing = validateStep();
    if (missing.length > 0) {
      setValidationErrors(missing);
      return;
    }
    setValidationErrors([]);

    if (step < 7) {
      setStep(step + 1);
    } else {
      // Build final profile — merge contextual fields into extraContext
      const contextualSummary = buildContextualSummary(profile);
      const finalProfile: UserProfile = {
        ...(profile as UserProfile),
        extraContext: [
          profile.extraContext || "",
          contextualSummary,
        ].filter(Boolean).join("\n\n"),
      };
      onComplete(finalProfile);
    }
  };

  const prev = () => {
    setValidationErrors([]);
    if (step > 1) setStep(step - 1);
    else onBack();
  };

  // Determine contextual mode
  const employmentType = profile.employmentType || "";
  const isFounder = FOUNDER_TYPES.includes(employmentType);
  const isFreelancer = FREELANCE_TYPES.includes(employmentType);
  const isSelfEmployed = SELF_EMPLOYMENT_TYPES.includes(employmentType);

  return (
    <div className="min-h-screen bg-black flex lg:flex-row flex-col">
      {/* Sidebar Rail (Desktop) */}
      <div className="hidden lg:flex w-72 border-r border-white/5 p-10 flex-col shrink-0 bg-[#0A0A0B]">
        <div className="flex items-center gap-3 mb-16">
          <div className="w-8 h-8 bg-emerald-500 rounded-sm rotate-45 flex items-center justify-center">
            <div className="w-4 h-4 bg-black rounded-sm -rotate-45" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-widest uppercase">ArshMind</h1>
        </div>

        <nav className="space-y-8 flex-1">
          {STEPS.map((s) => (
            <div key={s.id} className="relative group">
              {step === s.id && (
                <motion.div
                  layoutId="active-step-indicator"
                  className="absolute -left-10 top-0 bottom-0 w-1 bg-emerald-500"
                />
              )}
              <div className="flex items-center">
                <div className={cn(
                  "w-8 h-8 rounded-none border-geom flex items-center justify-center text-[10px] font-mono transition-all duration-500 mr-4",
                  step === s.id ? "bg-emerald-500 text-black border-emerald-400" :
                    step > s.id ? "bg-emerald-500/20 text-emerald-500 border-emerald-500/30" : "bg-white/5 text-slate-600 border-white/5"
                )}>
                  {step > s.id ? <Check size={14} strokeWidth={3} /> : `0${s.id}`}
                </div>
                <div className="flex flex-col">
                  <span className={cn(
                    "text-[10px] uppercase tracking-[0.2em] font-mono transition-all duration-300",
                    step === s.id ? "text-white font-bold" : step > s.id ? "text-slate-400" : "text-slate-600"
                  )}>
                    {s.title}
                  </span>
                  {/* Show required indicator */}
                  {REQUIRED_PER_STEP[s.id]?.length > 0 && (
                    <span className="text-[7px] font-mono text-emerald-500/40 tracking-widest uppercase mt-0.5">
                      {REQUIRED_PER_STEP[s.id].length} required
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </nav>

        <div className="mt-auto space-y-4">
          <div className="h-px bg-white/5 w-full" />
          <div className="flex items-center gap-3 text-slate-500 text-[9px] font-mono tracking-widest">
            <Lock size={12} className="text-emerald-500/50" />
            <span className="uppercase">Quantum Encrypted</span>
          </div>
        </div>
      </div>

      {/* Top Navigation (Mobile) */}
      <div className="lg:hidden sticky top-0 bg-black/90 backdrop-blur-md z-40 border-b border-white/5">
        <div className="overflow-x-auto flex gap-3 p-4 no-scrollbar">
          {STEPS.map((s) => (
            <div
              key={s.id}
              className={cn(
                "flex-shrink-0 px-4 py-2 border-geom text-[9px] font-mono uppercase tracking-widest flex items-center gap-2",
                step === s.id ? "bg-emerald-500 text-black border-emerald-400" :
                  step > s.id ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-white/5 text-slate-600 border-white/5"
              )}
            >
              <div className="w-4 h-4 flex items-center justify-center">
                {step > s.id ? <Check size={10} strokeWidth={3} /> : s.id}
              </div>
              {s.title}
            </div>
          ))}
        </div>
        <div className="w-full h-0.5 bg-white/5">
          <motion.div
            className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
            initial={false}
            animate={{ width: `${(step / 7) * 100}%` }}
          />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col p-6 sm:p-12 lg:p-20 overflow-y-auto bg-[#0F1115]">
        <div className="max-w-xl w-full mx-auto flex-1 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-10"
            >
              {/* Step Title */}
              <div className="relative border-l border-emerald-500/30 pl-8">
                <span className="text-[10px] text-emerald-500 font-mono tracking-[0.4em] uppercase block mb-3">
                  Module // 0{step}
                </span>
                <h3 className="text-4xl font-bold text-white uppercase tracking-tighter leading-none mb-2">
                  {STEPS[step - 1].title}
                </h3>
                <div className="h-1 w-12 bg-emerald-500" />
                {REQUIRED_PER_STEP[step]?.length > 0 && (
                  <p className="text-[9px] text-slate-600 font-mono mt-3 uppercase tracking-widest">
                    Fields marked with <span className="text-rose-500">*</span> are required to proceed
                  </p>
                )}
              </div>

              {/* Validation Error Banner */}
              <AnimatePresence>
                {validationErrors.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="flex items-start gap-3 p-4 bg-rose-500/5 border border-rose-500/20"
                  >
                    <AlertCircle size={14} className="text-rose-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[9px] font-mono font-bold text-rose-500 uppercase tracking-widest mb-1">
                        // MISSING_REQUIRED_FIELDS
                      </div>
                      <div className="text-[9px] font-mono text-slate-400 uppercase tracking-wider">
                        {validationErrors.join(" · ")}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Step Content */}
              <div className="space-y-8">

                {/* ── STEP 1: Personal Base ── */}
                {step === 1 && (
                  <>
                    <HUDInput
                      label="Operative Name"
                      required
                      value={profile.name}
                      onChange={v => updateProfile({ name: v })}
                      placeholder="IDENTIFY YOURSELF"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <HUDInput
                        label="Current Age"
                        required
                        type="number"
                        value={profile.age}
                        onChange={v => updateProfile({ age: parseNumericInput(v) })}
                        placeholder="25"
                        min={16}
                        max={70}
                        presets={AGE_PRESETS}
                        onPresetSelect={v => updateProfile({ age: v })}
                        getRangeTag={v =>
                          v <= 22 ? "EARLY_STAGE" :
                          v <= 27 ? "LAUNCH_WINDOW" :
                          v <= 34 ? "GROWTH_PHASE" :
                          v <= 44 ? "PEAK_LEVERAGE" : "CAPITAL_PRESERVE"
                        }
                      />
                      <HUDInput
                        label="Location / City"
                        required
                        value={profile.city}
                        onChange={v => updateProfile({ city: v })}
                        placeholder="Mumbai, IN"
                      />
                    </div>
                    <HUDSelect
                      label="Professional Education"
                      required
                      options={EDUCATION_LEVELS}
                      value={profile.education}
                      onChange={v => updateProfile({ education: v })}
                    />
                    <HUDToggleGroup
                      label="Social Matrix"
                      required
                      options={["Single", "Married", "In Relationship"]}
                      value={profile.maritalStatus}
                      onChange={v => updateProfile({ maritalStatus: v })}
                    />
                  </>
                )}

                {/* ── STEP 2: Career Profile ── */}
                {step === 2 && (
                  <>
                    <HUDInput
                      label="Primary Designation"
                      required
                      value={profile.jobTitle}
                      onChange={v => updateProfile({ jobTitle: v })}
                      placeholder="Senior Systems Architect"
                    />
                    <HUDInput
                      label="Years of Experience"
                      type="number"
                      value={profile.experience}
                      onChange={v => updateProfile({ experience: parseNumericInput(v) })}
                      placeholder="0"
                      min={0}
                      step={0.5}
                      presets={EXPERIENCE_PRESETS}
                      onPresetSelect={v => updateProfile({ experience: v })}
                      getRangeTag={v =>
                        v < 1 ? "FRESHER_BASELINE" :
                        v < 3 ? "JUNIOR_TRACK" :
                        v < 6 ? "MID_LEVEL" :
                        v < 11 ? "SENIOR_TIER" : "VETERAN_EXEC"
                      }
                    />
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-slate-400 font-mono text-[10px] tracking-widest uppercase mb-1">
                        <label>
                          Base Compensation (Annual)
                          <span className="text-rose-500 ml-1">*</span>
                        </label>
                        <span className="text-emerald-500 font-bold text-sm">
                          ₹{((profile.salary || 0) / 100000).toFixed(1)}L PA
                        </span>
                      </div>
                      <HUDSlider
                        min={0}
                        max={10000000}
                        step={50000}
                        value={profile.salary ?? 0}
                        onChange={v => updateProfile({ salary: v })}
                      />
                      <div className="flex justify-between text-[8px] font-mono text-slate-700 uppercase tracking-widest">
                        <span>₹0</span>
                        <span>₹1Cr</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <HUDSelect
                        label="Sector"
                        required
                        options={INDUSTRIES}
                        value={profile.industry}
                        onChange={v => updateProfile({ industry: v })}
                      />
                      <HUDSelect
                        label="Employment Protocol"
                        required
                        options={EMPLOYMENT_TYPES}
                        value={profile.employmentType}
                        onChange={v => updateProfile({
                          employmentType: v,
                          // Reset contextual fields when type changes
                          startupStage: undefined,
                          teamSize: undefined,
                          businessType: undefined,
                          freelanceDomain: undefined,
                          freelanceScale: undefined,
                          monthlyRevenue: undefined,
                        })}
                      />
                    </div>

                    {/* ── Contextual: Founder / Business Owner ── */}
                    <AnimatePresence>
                      {isFounder && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="pt-4 space-y-6 border-l-2 border-amber-500/30 pl-6">
                            <div className="text-[9px] font-mono text-amber-500 uppercase tracking-widest">
                              // FOUNDER_PROFILE_DETECTED — Additional Parameters
                            </div>
                            <HUDSelect
                              label="Business Type"
                              options={BUSINESS_TYPES}
                              value={profile.businessType}
                              onChange={v => updateProfile({ businessType: v })}
                            />
                            <HUDSelect
                              label="Startup / Business Stage"
                              options={STARTUP_STAGES}
                              value={profile.startupStage}
                              onChange={v => updateProfile({ startupStage: v })}
                            />
                            <HUDSelect
                              label="Team Size"
                              options={TEAM_SIZES}
                              value={profile.teamSize}
                              onChange={v => updateProfile({ teamSize: v })}
                            />
                            <div className="space-y-3">
                              <div className="flex justify-between items-center text-slate-400 font-mono text-[10px] tracking-widest uppercase">
                                <label>Monthly Revenue (Current)</label>
                                <span className="text-amber-500 font-bold text-sm">
                                  ₹{((profile.monthlyRevenue || 0) / 1000).toFixed(0)}K
                                </span>
                              </div>
                              <HUDSlider
                                min={0}
                                max={5000000}
                                step={10000}
                                value={profile.monthlyRevenue || 0}
                                onChange={v => updateProfile({ monthlyRevenue: v })}
                              />
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* ── Contextual: Freelancer ── */}
                    <AnimatePresence>
                      {isFreelancer && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="pt-4 space-y-6 border-l-2 border-cyan-500/30 pl-6">
                            <div className="text-[9px] font-mono text-cyan-500 uppercase tracking-widest">
                              // FREELANCE_PROFILE_DETECTED — Additional Parameters
                            </div>
                            <HUDSelect
                              label="Freelance Domain"
                              options={FREELANCE_DOMAINS}
                              value={profile.freelanceDomain}
                              onChange={v => updateProfile({ freelanceDomain: v })}
                            />
                            <HUDToggleGroup
                              label="Monthly Earnings Scale"
                              options={FREELANCE_SCALES}
                              value={profile.freelanceScale}
                              onChange={v => updateProfile({ freelanceScale: v })}
                            />
                            <div className="grid grid-cols-2 gap-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">
                              <div className="p-4 bg-black/40 border border-white/5">
                                <div className="text-[8px] mb-2 text-slate-600">Client Base</div>
                                <HUDToggleGroup
                                  label=""
                                  options={["1–3 clients", "4–10 clients", "10+ clients"]}
                                  value={(profile as any).clientBase}
                                  onChange={v => updateProfile({ ...(profile as any), clientBase: v })}
                                />
                              </div>
                              <div className="p-4 bg-black/40 border border-white/5">
                                <div className="text-[8px] mb-2 text-slate-600">Work Mode</div>
                                <HUDToggleGroup
                                  label=""
                                  options={["Remote", "On-site", "Hybrid"]}
                                  value={(profile as any).workMode}
                                  onChange={v => updateProfile({ ...(profile as any), workMode: v })}
                                />
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* ── Contextual: Self-employed (not specifically founder/freelancer) ── */}
                    <AnimatePresence>
                      {isSelfEmployed && !isFounder && !isFreelancer && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="pt-4 space-y-6 border-l-2 border-emerald-500/30 pl-6">
                            <div className="text-[9px] font-mono text-emerald-500 uppercase tracking-widest">
                              // SELF_EMPLOYED_PROFILE — Additional Parameters
                            </div>
                            <HUDSelect
                              label="Business / Practice Type"
                              options={BUSINESS_TYPES}
                              value={profile.businessType}
                              onChange={v => updateProfile({ businessType: v })}
                            />
                            <HUDSelect
                              label="Business Scale"
                              options={STARTUP_STAGES}
                              value={profile.startupStage}
                              onChange={v => updateProfile({ startupStage: v })}
                            />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </>
                )}

                {/* ── STEP 3: Financial Status ── */}
                {step === 3 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-10">
                    <HUDInput
                      label="Liquid Balance (Bank)"
                      type="number"
                      min={0}
                      value={profile.bankBalance}
                      onChange={v => updateProfile({ bankBalance: parseNumericInput(v) })}
                      placeholder="0"
                      presets={LIQUID_PRESETS}
                      onPresetSelect={v => updateProfile({ bankBalance: v })}
                      getRangeTag={v =>
                        v === 0 ? "ZERO_LIQUIDITY" :
                        v < 100000 ? "STARTER_BUFFER" :
                        v < 500000 ? "MODERATE_RESERVE" : "STRONG_LIQUIDITY"
                      }
                    />
                    <HUDInput
                      label="Monthly Retention (Savings)"
                      required
                      type="number"
                      min={0}
                      value={profile.monthlySavings}
                      onChange={v => updateProfile({ monthlySavings: parseNumericInput(v) })}
                      placeholder="0"
                      presets={SAVINGS_PRESETS}
                      onPresetSelect={v => updateProfile({ monthlySavings: v })}
                      getRangeTag={v => {
                        if (profile.takeHomeIncome && profile.takeHomeIncome > 0) {
                          const pct = Math.round((v / profile.takeHomeIncome) * 100);
                          return `${pct}%_RATE`;
                        }
                        return v === 0 ? "BREAK_EVEN" : v < 20000 ? "BASELINE_SAVE" : "HIGH_ACCUMULATION";
                      }}
                    />
                    <HUDInput
                      label="Volatile Assets (Equity/Crypto)"
                      type="number"
                      min={0}
                      value={profile.mutualFunds}
                      onChange={v => updateProfile({ mutualFunds: parseNumericInput(v) })}
                      placeholder="0"
                      presets={ZERO_PRESET}
                      onPresetSelect={v => updateProfile({ mutualFunds: v })}
                    />
                    <HUDInput
                      label="Stable Reserves (FD/Gold)"
                      type="number"
                      min={0}
                      value={profile.fixedDeposits}
                      onChange={v => updateProfile({ fixedDeposits: parseNumericInput(v) })}
                      placeholder="0"
                      presets={ZERO_PRESET}
                      onPresetSelect={v => updateProfile({ fixedDeposits: v })}
                    />
                    <HUDInput
                      label="Net Inflow Monthly (Take-home)"
                      required
                      type="number"
                      min={0}
                      value={profile.takeHomeIncome}
                      onChange={v => updateProfile({ takeHomeIncome: parseNumericInput(v) })}
                      placeholder="0"
                      presets={ZERO_PRESET}
                      onPresetSelect={v => updateProfile({ takeHomeIncome: v })}
                    />
                    <HUDInput
                      label="Burn Rate Monthly (Expenses)"
                      required
                      type="number"
                      min={0}
                      value={profile.monthlyExpenses}
                      onChange={v => updateProfile({ monthlyExpenses: parseNumericInput(v) })}
                      placeholder="0"
                    />

                    {/* Founder-specific: Revenue in financials */}
                    {isFounder && (
                      <div className="sm:col-span-2 pt-2 border-t border-white/5">
                        <div className="text-[9px] font-mono text-amber-500 uppercase tracking-widest mb-4">
                          // BUSINESS_FINANCIALS
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                          <HUDInput
                            label="Monthly Business Revenue"
                            type="number"
                            min={0}
                            value={profile.monthlyRevenue}
                            onChange={v => updateProfile({ monthlyRevenue: parseNumericInput(v) })}
                            placeholder="0"
                            presets={ZERO_PRESET}
                            onPresetSelect={v => updateProfile({ monthlyRevenue: v })}
                          />
                          <HUDInput
                            label="Business Runway (Months)"
                            type="number"
                            min={0}
                            value={profile.financialRunway}
                            onChange={v => updateProfile({ financialRunway: parseNumericInput(v) })}
                            placeholder="0"
                            presets={RUNWAY_PRESETS}
                            onPresetSelect={v => updateProfile({ financialRunway: v })}
                            getRangeTag={v =>
                              v === 0 ? "CRITICAL_ZERO" :
                              v <= 3 ? "TIGHT_BUFFER" :
                              v <= 6 ? "STANDARD_BUFFER" :
                              v <= 12 ? "SOLID_RUNWAY" : "FORTIFIED"
                            }
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ── STEP 4: Assets & Liabilities ── */}
                {step === 4 && (
                  <>
                    <div className="space-y-4">
                      <label className="text-[10px] uppercase font-mono text-slate-500 tracking-widest">
                        Asset Inventory
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {ASSETS.map(asset => (
                          <HUDToggle
                            key={asset}
                            active={profile.assets?.includes(asset)}
                            onClick={() => toggleArrayItem("assets", asset)}
                            label={asset}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="space-y-4">
                      <label className="text-[10px] uppercase font-mono text-slate-500 tracking-widest">
                        Debt Vectors
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {LOANS.map(loan => (
                          <HUDToggle
                            key={loan}
                            active={profile.loans?.includes(loan)}
                            onClick={() => toggleArrayItem("loans", loan)}
                            label={loan}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <HUDInput
                        label="Monthly EMI Payoff"
                        type="number"
                        min={0}
                        value={profile.monthlyEmi}
                        onChange={v => updateProfile({ monthlyEmi: parseNumericInput(v) })}
                        placeholder="0"
                        presets={ZERO_PRESET}
                        onPresetSelect={v => updateProfile({ monthlyEmi: v })}
                        getRangeTag={v => (v === 0 ? "DEBT_FREE_EMI" : "ACTIVE_EMI")}
                      />
                      <HUDInput
                        label="Total Outstanding Debt"
                        type="number"
                        min={0}
                        value={profile.outstandingDebt}
                        onChange={v => updateProfile({ outstandingDebt: parseNumericInput(v) })}
                        placeholder="0"
                        presets={ZERO_PRESET}
                        onPresetSelect={v => updateProfile({ outstandingDebt: v })}
                        getRangeTag={v => (v === 0 ? "ZERO_PRINCIPAL" : "ACTIVE_PRINCIPAL")}
                      />
                    </div>
                  </>
                )}

                {/* ── STEP 5: Dreams & Goals ── */}
                {step === 5 && (
                  <>
                    <div className="space-y-4">
                      <label className="text-[10px] uppercase font-mono text-slate-500 tracking-widest">
                        Objective Matrix
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {GOALS.map(goal => (
                          <HUDToggle
                            key={goal.id}
                            active={profile.goals?.includes(goal.id)}
                            onClick={() => toggleArrayItem("goals", goal.id)}
                            label={`${goal.emoji} ${goal.label}`}
                          />
                        ))}
                      </div>
                    </div>
                    {profile.goals && profile.goals.length > 0 && (
                      <HUDSelect
                        label="Priority Alpha (Top Goal)"
                        options={GOALS.filter(g => profile.goals?.includes(g.id)).map(g => g.label)}
                        value={profile.primaryGoal}
                        onChange={v => updateProfile({ primaryGoal: v })}
                      />
                    )}

                    {/* Founder-specific goals */}
                    {isFounder && (
                      <div className="pt-4 border-t border-white/5 space-y-4">
                        <div className="text-[9px] font-mono text-amber-500 uppercase tracking-widest">
                          // FOUNDER_MILESTONES
                        </div>
                        <HUDToggleGroup
                          label="Startup Exit Goal"
                          options={["Profitable & Hold", "Strategic Acquisition", "VC Funding / Scale", "IPO (Long-term)", "No exit plan yet"]}
                          value={(profile as any).exitGoal}
                          onChange={v => updateProfile({ ...(profile as any), exitGoal: v })}
                        />
                      </div>
                    )}
                  </>
                )}

                {/* ── STEP 6: Risk DNA ── */}
                {step === 6 && (
                  <>
                    <div className="space-y-6">
                      <div className="flex justify-between items-end border-b border-white/5 pb-2">
                        <label className="text-[10px] uppercase font-mono text-slate-500 tracking-widest">
                          Risk Calibration <span className="text-rose-500">*</span>
                        </label>
                        <span className={cn(
                          "text-xs font-mono font-bold uppercase tracking-widest pb-1",
                          profile.riskLevel === "Aggressive" ? "text-rose-500" :
                            profile.riskLevel === "Moderate" ? "text-amber-500" : "text-emerald-500"
                        )}>
                          {profile.riskLevel || "— Select —"}
                        </span>
                      </div>
                      <div className="flex gap-4">
                        {RISK_LEVELS.map(level => (
                          <button
                            key={level}
                            onClick={() => updateProfile({ riskLevel: level })}
                            className={cn(
                              "flex-1 p-3 text-[10px] font-mono font-bold uppercase border-[2px] transition-all duration-300",
                              profile.riskLevel === level
                                ? "bg-emerald-500 text-black border-emerald-400"
                                : "bg-white/5 border-white/10 text-slate-500 hover:border-white/20"
                            )}
                          >
                            {level}
                          </button>
                        ))}
                      </div>
                      <div className="p-6 bg-black/40 border-geom border-emerald-500/20 text-[11px] text-slate-400 leading-relaxed font-mono">
                        <div className="flex gap-3">
                          <span className="text-emerald-500 font-bold shrink-0">//</span>
                          <span>
                            {profile.riskLevel === "Conservative"
                              ? "PRIORITY: CAPITAL SHIELDING. FOCUS ON SYSTEMIC STABILITY AND INFLATION RESISTANCE."
                              : profile.riskLevel === "Aggressive"
                                ? "PRIORITY: ACCELERATED ACCUMULATION. EXPLOITING VOLATILITY FOR MAXIMAL DELTA."
                                : "PRIORITY: EQUILIBRIUM. BALANCED VECTOR ALLOCATION ACROSS STABLE AND VOLATILE ASSETS."}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <HUDInput
                        label="Monthly Loss Threshold"
                        type="number"
                        min={0}
                        value={profile.riskTolerance}
                        onChange={v => updateProfile({ riskTolerance: parseNumericInput(v) })}
                        placeholder="0"
                        presets={ZERO_PRESET}
                        onPresetSelect={v => updateProfile({ riskTolerance: v })}
                        getRangeTag={v => (v === 0 ? "ZERO_DRAWDOWN" : "LOSS_CAPPED")}
                      />
                      <HUDInput
                        label="Entropy Runway (Months)"
                        type="number"
                        min={0}
                        value={profile.financialRunway}
                        onChange={v => updateProfile({ financialRunway: parseNumericInput(v) })}
                        placeholder="0"
                        presets={RUNWAY_PRESETS}
                        onPresetSelect={v => updateProfile({ financialRunway: v })}
                        getRangeTag={v =>
                          v === 0 ? "CRITICAL_ZERO" :
                          v <= 3 ? "TIGHT_BUFFER" :
                          v <= 6 ? "STANDARD_BUFFER" :
                          v <= 12 ? "SOLID_RUNWAY" : "FORTIFIED"
                        }
                      />
                    </div>
                  </>
                )}

                {/* ── STEP 7: Constraints ── */}
                {step === 7 && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <HUDInput
                        label="Dependents"
                        type="number"
                        value={profile.dependents}
                        onChange={v => updateProfile({ dependents: parseNumericInput(v) })}
                        placeholder="0"
                        min={0}
                        presets={DEPENDENTS_PRESETS}
                        onPresetSelect={v => updateProfile({ dependents: v })}
                        getRangeTag={v =>
                          v === 0 ? "ZERO_DEPENDENCY" :
                          v <= 2 ? "MODERATE_LOAD" : "HIGH_RESPONSIBILITY"
                        }
                      />
                      <HUDSelect
                        label="Geographic Elasticity"
                        options={LOCATIONS}
                        value={profile.locationFlexibility}
                        onChange={v => updateProfile({ locationFlexibility: v })}
                      />
                    </div>
                    <div className="space-y-4">
                      <label className="text-[10px] uppercase font-mono text-slate-500 tracking-widest">
                        Hard Constraints
                      </label>
                      <div className="flex flex-wrap gap-3">
                        {COMMITMENTS.map(c => (
                          <HUDToggle
                            key={c}
                            active={profile.commitments?.includes(c)}
                            onClick={() => toggleArrayItem("commitments", c)}
                            label={c}
                          />
                        ))}
                      </div>
                    </div>
                    <HUDSelect
                      label="Vector Urgency"
                      options={URGENCY_LEVELS}
                      value={profile.timelineUrgency}
                      onChange={v => updateProfile({ timelineUrgency: v })}
                    />
                    <div className="space-y-4">
                      <label className="text-[10px] uppercase font-mono text-slate-500 tracking-widest">
                        Entropy Parameters (Additional Notes)
                      </label>
                      <textarea
                        className="w-full bg-[#0A0A0B] border-geom border-white/10 focus:border-emerald-500/50 p-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500/10 transition-all font-mono leading-relaxed"
                        rows={5}
                        placeholder="ADDITIONAL SYSTEM PARAMETERS OR CONSTRAINTS..."
                        value={profile.extraContext || ""}
                        onChange={e => updateProfile({ extraContext: e.target.value })}
                      />
                    </div>
                  </>
                )}

              </div>
            </motion.div>
          </AnimatePresence>

          <footer className="mt-10 pt-6 border-t border-white/5 flex justify-between gap-4">
            <button
              onClick={prev}
              className="px-6 py-3 border-geom border-white/10 text-slate-500 flex items-center gap-2.5 hover:border-white/20 hover:text-white transition-all uppercase text-[10px] font-mono tracking-widest cursor-pointer"
            >
              <ChevronLeft size={14} />
              <span>Reverse</span>
            </button>
            <button
              onClick={next}
              className="px-8 py-3 bg-emerald-500 text-black font-bold flex items-center gap-2.5 hover:bg-emerald-400 transition-all uppercase text-[10px] font-mono tracking-[0.2em] shadow-[0_10px_40px_rgba(16,185,129,0.2)] border-geom border-emerald-400 cursor-pointer"
            >
              <span>{step === 7 ? "Analyze Engine" : "Proceed"}</span>
              <ChevronRight size={14} />
            </button>
          </footer>
        </div>
      </div>
    </div>
  );
}

// ── HUD Components ───────────────────────────────────────────────────────────

function HUDInput({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required,
  min,
  max,
  step,
  presets,
  onPresetSelect,
  getRangeTag,
}: {
  label: string;
  value?: any;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  min?: number;
  max?: number;
  step?: number;
  presets?: RangePreset[];
  onPresetSelect?: (v: number) => void;
  getRangeTag?: (v: number) => string;
}) {
  const hasNumericValue =
    type === "number" &&
    value !== undefined &&
    value !== null &&
    value !== "" &&
    !Number.isNaN(Number(value));
  const numericValue = hasNumericValue ? Number(value) : undefined;
  const rangeTag =
    numericValue !== undefined && getRangeTag ? getRangeTag(numericValue) : null;

  return (
    <div className="space-y-3 group">
      <div className="flex items-center justify-between gap-2">
        <label className="text-[9px] uppercase font-mono text-slate-500 tracking-[0.2em] block group-focus-within:text-emerald-500 transition-colors">
          {label}
          {required && <span className="text-rose-500 ml-1">*</span>}
        </label>
        {rangeTag && (
          <span className="text-[8px] font-mono text-emerald-500/80 uppercase tracking-widest">
            // {rangeTag}
          </span>
        )}
      </div>
      <input
        type={type}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        min={min}
        max={max}
        step={step}
        className="w-full bg-[#0A0A0B] border-geom border-white/10 focus:border-emerald-500/50 p-3 text-sm text-white placeholder:text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500/10 transition-all font-mono"
      />
      {presets && presets.length > 0 && onPresetSelect && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {presets.map((preset) => {
            const isActive =
              numericValue !== undefined &&
              numericValue >= preset.min &&
              numericValue <= preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onPresetSelect(preset.value)}
                className={cn(
                  "px-2.5 py-1 text-[8px] font-mono uppercase tracking-wider border transition-all",
                  isActive
                    ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-400 font-bold"
                    : "bg-white/[0.03] border-white/10 text-slate-500 hover:border-emerald-500/30 hover:text-slate-300"
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function HUDSelect({ label, options, value, onChange, required }: {
  label: string;
  options: string[];
  value?: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <div className="space-y-3 group">
      <label className="text-[9px] uppercase font-mono text-slate-500 tracking-[0.2em] block group-focus-within:text-emerald-500 transition-colors">
        {label}
        {required && <span className="text-rose-500 ml-1">*</span>}
      </label>
      <div className="relative">
        <select
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-[#0A0A0B] border-geom border-white/10 focus:border-emerald-500/50 p-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500/10 transition-all font-mono appearance-none cursor-pointer pr-12"
        >
          <option value="" disabled className="bg-black text-slate-500">SELECT PARAMETER</option>
          {options.map((opt: string) => (
            <option key={opt} value={opt} className="bg-black text-white">{opt.toUpperCase()}</option>
          ))}
        </select>
        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-emerald-500">
          <ChevronRight size={16} className="rotate-90" />
        </div>
      </div>
    </div>
  );
}

function HUDToggleGroup({ label, options, value, onChange, required }: {
  label: string;
  options: string[];
  value?: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <div className="space-y-4">
      {label && (
        <label className="text-[9px] uppercase font-mono text-slate-500 tracking-[0.2em] block">
          {label}
          {required && <span className="text-rose-500 ml-1">*</span>}
        </label>
      )}
      <div className="flex flex-wrap gap-3">
        {options.map((opt: string) => (
          <button
            key={opt}
            onClick={() => onChange(opt)}
            className={cn(
              "px-4 py-3 text-[9px] font-mono font-bold uppercase border-[2px] transition-all duration-300 cursor-pointer",
              value === opt
                ? "bg-emerald-500 text-black border-emerald-400 shadow-[0_5px_20px_rgba(16,185,129,0.15)]"
                : "bg-white/5 border-white/10 text-slate-500 hover:border-white/20 hover:text-slate-300"
            )}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

function HUDToggle({ active, onClick, label }: {
  active?: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "p-3 text-[10px] font-mono font-bold uppercase border-[2px] transition-all duration-300 text-left relative group cursor-pointer",
        active ? "bg-emerald-500 text-black border-emerald-400" : "bg-white/5 border-white/10 text-slate-500 hover:border-white/20"
      )}
    >
      <span className="relative z-10">{label}</span>
      {active && <Check size={12} strokeWidth={3} className="absolute top-2 right-2 text-black" />}
      {!active && <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-white/10" />}
    </button>
  );
}

function HUDSlider({ min, max, step, value, onChange }: {
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="relative py-2">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1 bg-white/10 rounded-none appearance-none cursor-pointer accent-emerald-500"
      />
    </div>
  );
}

// Helper — builds a natural-language summary of contextual fields to append to extraContext
function buildContextualSummary(profile: ExtendedProfile): string {
  const parts: string[] = [];

  if (profile.businessType) parts.push(`Business type: ${profile.businessType}`);
  if (profile.startupStage) parts.push(`Business stage: ${profile.startupStage}`);
  if (profile.teamSize) parts.push(`Team size: ${profile.teamSize}`);
  if (profile.monthlyRevenue) parts.push(`Monthly business revenue: ₹${profile.monthlyRevenue.toLocaleString()}`);
  if (profile.freelanceDomain) parts.push(`Freelance domain: ${profile.freelanceDomain}`);
  if (profile.freelanceScale) parts.push(`Freelance earnings scale: ${profile.freelanceScale}`);
  if ((profile as any).exitGoal) parts.push(`Startup exit goal: ${(profile as any).exitGoal}`);
  if ((profile as any).clientBase) parts.push(`Freelance client base: ${(profile as any).clientBase}`);
  if ((profile as any).workMode) parts.push(`Work mode: ${(profile as any).workMode}`);

  return parts.length > 0 ? `[Contextual Profile]\n${parts.join("\n")}` : "";
}