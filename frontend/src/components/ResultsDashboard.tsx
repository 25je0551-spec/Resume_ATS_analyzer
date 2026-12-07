"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Sparkles,
  Copy,
  Check,
  GraduationCap,
  Building2,
  Mail,
  Phone,
  ExternalLink,
  Search,
  Code2,
  FileText,
  Layers,
  Target,
  User,
  Briefcase,
  ArrowRight,
} from "lucide-react";
import { AnalysisResponse } from "@/types/analysis";
import { ScoreGauge } from "@/components/ScoreGauge";

type TabId = "audit" | "bullets" | "skills" | "profile" | "internships" | "raw";

const TABS: { id: TabId; label: string; icon: typeof Target }[] = [
  { id: "audit", label: "ATS Audit", icon: Target },
  { id: "bullets", label: "Bullet Rewriter", icon: Sparkles },
  { id: "skills", label: "Skill Gap", icon: Layers },
  { id: "profile", label: "Candidate Profile", icon: User },
  { id: "internships", label: "Internships", icon: Briefcase },
  { id: "raw", label: "Raw Inspector", icon: Code2 },
];

interface ResultsDashboardProps {
  data: AnalysisResponse;
}

export function ResultsDashboard({ data }: ResultsDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabId>("audit");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedJson, setCopiedJson] = useState(false);
  const [rawView, setRawView] = useState<"json" | "text">("json");

  const { profile, analysis, gap_analysis, improvement, ranked_jobs, search_query, raw_text } =
    data;

  const handleCopy = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(idx);
      setTimeout(() => setCopiedIndex(null), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(profile, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  const matchedCount = gap_analysis.matching_skills.length;
  const missingCount = gap_analysis.missing_skills.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      {/* Demo / Warning Banners */}
      {data.is_demo && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-200 bg-indigo-50/80 px-4 py-3 text-xs text-indigo-900">
          <div className="flex items-center gap-2 font-medium">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            <span>
              <strong>Interactive Demo Mode:</strong> Showing sample candidate output. Upload a
              PDF resume and paste a job description above to run the live Python agent pipeline.
            </span>
          </div>
        </div>
      )}

      {data.warnings && data.warnings.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div className="space-y-1">
              {data.warnings.map((w, i) => (
                <p key={i}>{w}</p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Candidate Overview Hero Card */}
      <section className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xl shadow-slate-900/[0.04] sm:p-7">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Analysis Complete
            </div>

            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                {profile.name || "Unnamed Candidate"}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-slate-600">
                {profile.email && (
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-4 w-4 text-slate-400" />
                    {profile.email}
                  </span>
                )}
                {profile.phone && (
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {profile.phone}
                  </span>
                )}
              </div>
            </div>

            {/* Quick Metric Pills */}
            <div className="flex flex-wrap gap-2.5 pt-1">
              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                  Skills Matched
                </p>
                <p className="font-mono text-lg font-bold text-emerald-900">
                  {matchedCount}
                  <span className="text-xs font-normal text-emerald-700">
                    {" "}
                    / {matchedCount + missingCount}
                  </span>
                </p>
              </div>

              <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3.5 py-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
                  Bullets Rewritten
                </p>
                <p className="font-mono text-lg font-bold text-indigo-900">
                  {improvement.improved_bullets.slice(0, 3).length}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Internship Matches
                </p>
                <p className="font-mono text-lg font-bold text-slate-900">
                  {ranked_jobs.length}
                </p>
              </div>
            </div>
          </div>

          <div className="self-center rounded-2xl border border-slate-100 bg-slate-50/70 px-6 py-4 md:self-auto">
            <ScoreGauge score={analysis.ats_score} />
          </div>
        </div>
      </section>

      {/* Navigation Tabs with Motion layoutId */}
      <div className="sticky top-3 z-20 rounded-2xl border border-slate-200/90 bg-white/85 p-1.5 shadow-lg shadow-slate-900/[0.04] backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  isActive ? "text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeTabPill"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-slate-900 shadow-sm"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                  {tab.id === "internships" && ranked_jobs.length > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] font-bold ${
                        isActive ? "bg-white/20 text-white" : "bg-indigo-100 text-indigo-700"
                      }`}
                    >
                      {ranked_jobs.length}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {activeTab === "audit" && (
          <motion.div
            key="audit"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 gap-5 lg:grid-cols-3"
          >
            {/* Strengths */}
            <div className="rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Strengths</h3>
              </div>
              <ul className="space-y-3">
                {analysis.strengths.map((item, idx) => (
                  <motion.li
                    key={idx}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3 text-sm leading-relaxed text-slate-700"
                  >
                    {item}
                  </motion.li>
                ))}
              </ul>
            </div>

            {/* Weaknesses */}
            <div className="rounded-2xl border border-rose-200/80 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Weaknesses</h3>
              </div>
              <ul className="space-y-3">
                {analysis.weaknesses.map((item, idx) => (
                  <motion.li
                    key={idx}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="rounded-xl border border-rose-100 bg-rose-50/50 p-3 text-sm leading-relaxed text-slate-700"
                  >
                    {item}
                  </motion.li>
                ))}
              </ul>
            </div>

            {/* Suggestions */}
            <div className="rounded-2xl border border-indigo-200/80 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                  <Lightbulb className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Actionable Suggestions</h3>
              </div>
              <ul className="space-y-3">
                {analysis.suggestions.map((item, idx) => (
                  <motion.li
                    key={idx}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 text-sm leading-relaxed text-slate-700"
                  >
                    {item}
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}

        {activeTab === "bullets" && (
          <motion.div
            key="bullets"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="space-y-5"
          >
            {/* Bullet Rewrites */}
            <div className="space-y-4">
              {improvement.improved_bullets.slice(0, 3).map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.06 }}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-3">
                    <span className="font-mono text-xs font-semibold text-slate-500">
                      BULLET REWRITE #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(item.improved, idx)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700"
                    >
                      {copiedIndex === idx ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy Improved
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 divide-y divide-slate-100 md:grid-cols-2 md:divide-x md:divide-y-0">
                    <div className="p-5">
                      <span className="mb-2 inline-block rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-rose-700">
                        Original
                      </span>
                      <p className="text-sm leading-relaxed text-slate-600">{item.original}</p>
                    </div>
                    <div className="bg-emerald-50/20 p-5">
                      <span className="mb-2 inline-block rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                        ATS Improved
                      </span>
                      <p className="text-sm font-medium leading-relaxed text-slate-900">
                        {item.improved}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* General Feedback */}
            <div className="rounded-2xl border border-indigo-200/80 bg-white p-6 shadow-sm">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
                <Sparkles className="h-4 w-4 text-indigo-600" />
                General Coach Feedback
              </h3>
              <div className="space-y-2.5">
                {improvement.overall_feedback.map((fb, idx) => (
                  <p
                    key={idx}
                    className="rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3 text-sm leading-relaxed text-slate-700"
                  >
                    {fb}
                  </p>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "skills" && (
          <motion.div
            key="skills"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="space-y-5"
          >
            {/* Overall Assessment */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Overall Gap Assessment
              </h3>
              <p className="mt-2 text-base font-medium leading-relaxed text-slate-800">
                {gap_analysis.overall_gap_assessment}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {/* Matching Skills */}
              <div className="rounded-2xl border border-emerald-200/80 bg-white p-6 shadow-sm">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  Matching Skills ({gap_analysis.matching_skills.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {gap_analysis.matching_skills.map((skill, idx) => (
                    <motion.span
                      key={skill}
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.03 }}
                      className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800"
                    >
                      {skill}
                    </motion.span>
                  ))}
                </div>
              </div>

              {/* Missing Skills */}
              <div className="rounded-2xl border border-rose-200/80 bg-white p-6 shadow-sm">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                  Missing Skills ({gap_analysis.missing_skills.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {gap_analysis.missing_skills.map((skill, idx) => (
                    <motion.span
                      key={skill}
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.03 }}
                      className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-800"
                    >
                      {skill}
                    </motion.span>
                  ))}
                </div>
              </div>
            </div>

            {/* Learning Priority Roadmap */}
            <div className="rounded-2xl border border-amber-200/80 bg-white p-6 shadow-sm">
              <h3 className="mb-4 text-sm font-bold text-slate-900">
                Recommended Learning Priority (Highest Impact First)
              </h3>
              <div className="space-y-2.5">
                {gap_analysis.learning_priority.map((skill, idx) => (
                  <motion.div
                    key={skill}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 font-mono text-xs font-bold text-amber-800">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-semibold text-slate-800">{skill}</span>
                    </div>
                    <span className="text-xs font-medium text-amber-700">
                      {idx === 0 ? "Immediate Focus" : idx <= 2 ? "High Priority" : "Next Up"}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "profile" && (
          <motion.div
            key="profile"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="space-y-5"
          >
            {/* Extracted Skills */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="mb-3 text-sm font-bold text-slate-900">Extracted Skills</h3>
              {profile.skills && profile.skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">No skills extracted.</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Education */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
                  <GraduationCap className="h-4 w-4 text-indigo-600" />
                  Education
                </h3>
                {profile.education && profile.education.length > 0 ? (
                  <div className="space-y-3">
                    {profile.education.map((edu, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                      >
                        <p className="text-sm font-bold text-slate-900">
                          {edu.institution || "Institution not specified"}
                        </p>
                        <p className="mt-1 text-xs font-medium text-slate-600">
                          {edu.degree || "Degree not specified"}
                        </p>
                        {edu.graduation_year && (
                          <p className="mt-2 inline-block rounded-md bg-white px-2 py-0.5 font-mono text-[11px] text-slate-500 shadow-2xs">
                            Class of {edu.graduation_year}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No education entries found.</p>
                )}
              </div>

              {/* Experience */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Building2 className="h-4 w-4 text-indigo-600" />
                  Work Experience
                </h3>
                {profile.experience && profile.experience.length > 0 ? (
                  <div className="space-y-4">
                    {profile.experience.map((exp, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-bold text-slate-900">
                              {exp.title || "Role"}
                            </p>
                            <p className="text-xs font-semibold text-indigo-700">
                              {exp.company || "Company"}
                            </p>
                          </div>
                          {(exp.start_date || exp.end_date) && (
                            <span className="rounded-md bg-white px-2.5 py-1 font-mono text-[11px] text-slate-500 shadow-2xs">
                              {exp.start_date || "?"} — {exp.end_date || "Present"}
                            </span>
                          )}
                        </div>
                        {exp.responsibilities && exp.responsibilities.length > 0 && (
                          <ul className="mt-3 space-y-1.5 border-t border-slate-200/70 pt-3">
                            {exp.responsibilities.map((resp, rIdx) => (
                              <li key={rIdx} className="flex gap-2 text-xs leading-relaxed text-slate-600">
                                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                                <span>{resp}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No work experience entries found.</p>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "internships" && (
          <motion.div
            key="internships"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 shadow-xs">
              <div className="flex flex-wrap items-center gap-2">
                <Search className="h-3.5 w-3.5 text-indigo-600" />
                <span className="font-semibold text-slate-700">Generated Search Query:</span>
                <code className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-indigo-700">
                  {search_query || "Candidate skill match"}
                </code>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                Showing all {ranked_jobs.length} {ranked_jobs.length === 1 ? "match" : "matches"}
              </span>
            </div>

            {ranked_jobs.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {ranked_jobs.map((job, idx) => (
                  <motion.div
                    key={`${job.title}-${idx}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="text-base font-bold text-slate-900">{job.title}</h4>
                          <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                            <Building2 className="h-3.5 w-3.5" />
                            {job.company}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 font-mono text-xs font-bold text-indigo-700">
                          {job.score}% match
                        </span>
                      </div>

                      <div className="mt-4">
                        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Skills Match
                        </p>
                        {job.matching_skills.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {job.matching_skills.map((skill) => (
                              <span
                                key={skill}
                                className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Matched via role relevance
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 border-t border-slate-100 pt-3.5">
                      <a
                        href={job.application_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600"
                      >
                        Apply Here
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                <Briefcase className="mx-auto h-8 w-8 text-slate-300" />
                <h4 className="mt-3 text-sm font-bold text-slate-800">
                  No Live Internships Returned
                </h4>
                <p className="mt-1 text-xs text-slate-500">
                  Verify your <code className="font-mono">TAVILY_API_KEY</code> in the root{" "}
                  <code className="font-mono">.env</code> file to enable live internship discovery.
                </p>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === "raw" && (
          <motion.div
            key="raw"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-5 py-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRawView("json")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    rawView === "json"
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-200/70"
                  }`}
                >
                  <Code2 className="h-3.5 w-3.5" />
                  Parsed Resume JSON
                </button>
                <button
                  type="button"
                  onClick={() => setRawView("text")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    rawView === "text"
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-200/70"
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  Extracted Resume Text
                </button>
              </div>

              {rawView === "json" && (
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-indigo-300"
                >
                  {copiedJson ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copied JSON
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy JSON
                    </>
                  )}
                </button>
              )}
            </div>

            <pre className="max-h-[460px] overflow-auto bg-slate-950 p-5 font-mono text-xs leading-relaxed text-slate-200">
              {rawView === "json" ? JSON.stringify(profile, null, 2) : raw_text}
            </pre>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom quick-jump footer */}
      {activeTab !== "internships" && ranked_jobs.length > 0 && (
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={() => setActiveTab("internships")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
          >
            Jump to {ranked_jobs.length} Internship Matches
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </motion.div>
  );
}
