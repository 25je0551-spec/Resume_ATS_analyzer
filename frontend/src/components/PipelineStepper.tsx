"use client";

import { motion } from "motion/react";
import {
  FileText,
  UserCheck,
  Gauge,
  Layers,
  Sparkles,
  Briefcase,
  Check,
  Loader2,
  Minus,
} from "lucide-react";
import { PipelineStageId } from "@/types/analysis";

export type StageState = "pending" | "running" | "done" | "skipped";

interface StageMeta {
  id: PipelineStageId;
  title: string;
  agent: string;
  icon: typeof FileText;
}

const STAGES: StageMeta[] = [
  { id: "extract", title: "PDF Text Extraction", agent: "PyMuPDF (fitz)", icon: FileText },
  { id: "parse", title: "Candidate Profile Parser", agent: "Llama 3.1 8B", icon: UserCheck },
  { id: "ats", title: "ATS Score & Audit", agent: "ATS Agent", icon: Gauge },
  { id: "skill_gap", title: "Skill Gap & Priority", agent: "Skill Gap Agent", icon: Layers },
  { id: "improve", title: "Bullet Rewriter Coach", agent: "Llama 3.3 70B", icon: Sparkles },
  { id: "internships", title: "Live Internship Matching", agent: "Tavily + Extractor", icon: Briefcase },
];

interface PipelineStepperProps {
  stages: Record<PipelineStageId, StageState>;
  statusMessage: string;
}

export function PipelineStepper({ stages, statusMessage }: PipelineStepperProps) {
  const completedCount = Object.values(stages).filter(
    (s) => s === "done" || s === "skipped"
  ).length;
  const progressPct = Math.round((completedCount / STAGES.length) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl border border-indigo-200/80 bg-white/95 p-6 shadow-lg shadow-indigo-500/5 backdrop-blur-sm"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-500 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-indigo-600" />
            </span>
            <h3 className="text-sm font-bold tracking-tight text-slate-900">
              Multi-Agent Pipeline Running
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-500">{statusMessage}</p>
        </div>

        <span className="rounded-full bg-indigo-50 px-3 py-1 font-mono text-xs font-semibold text-indigo-700">
          {progressPct}%
        </span>
      </div>

      <div className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-500"
          initial={{ width: "6%" }}
          animate={{ width: `${Math.max(8, progressPct)}%` }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {STAGES.map((stage, idx) => {
          const state = stages[stage.id];
          const Icon = stage.icon;

          const cardTone =
            state === "running"
              ? "border-indigo-300 bg-indigo-50/70 shadow-sm"
              : state === "done"
              ? "border-emerald-200 bg-emerald-50/50"
              : state === "skipped"
              ? "border-amber-200 bg-amber-50/50"
              : "border-slate-200/80 bg-slate-50/50 opacity-70";

          return (
            <motion.div
              key={stage.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04, duration: 0.25 }}
              className={`flex items-center gap-3 rounded-xl border p-3.5 transition-colors ${cardTone}`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  state === "running"
                    ? "bg-indigo-600 text-white"
                    : state === "done"
                    ? "bg-emerald-600 text-white"
                    : state === "skipped"
                    ? "bg-amber-500 text-white"
                    : "bg-slate-200 text-slate-500"
                }`}
              >
                {state === "running" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : state === "done" ? (
                  <Check className="h-4 w-4" />
                ) : state === "skipped" ? (
                  <Minus className="h-4 w-4" />
                ) : (
                  <Icon className="h-4 w-4" />
                )}
              </div>

              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-900">{stage.title}</p>
                <p className="truncate font-mono text-[11px] text-slate-500">{stage.agent}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
