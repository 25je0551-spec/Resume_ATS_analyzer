"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { AlertCircle, RotateCcw, Layers, ShieldCheck } from "lucide-react";
import { UploadWorkspace } from "@/components/UploadWorkspace";
import { PipelineStepper, StageState } from "@/components/PipelineStepper";
import { ResultsDashboard } from "@/components/ResultsDashboard";
import { DEMO_ANALYSIS_RESULT } from "@/lib/sample-data";
import {
  AnalysisResponse,
  PipelineStageId,
  PipelineStreamEvent,
} from "@/types/analysis";

const INITIAL_STAGES: Record<PipelineStageId, StageState> = {
  extract: "pending",
  parse: "pending",
  ats: "pending",
  skill_gap: "pending",
  improve: "pending",
  internships: "pending",
};

export default function HomePage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [stages, setStages] = useState<Record<PipelineStageId, StageState>>(INITIAL_STAGES);
  const [statusMessage, setStatusMessage] = useState("Initializing multi-agent workflow...");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResponse | null>(null);

  const handleAnalyze = async () => {
    if (!selectedFile || !jobDescription.trim()) return;

    setError(null);
    setResult(null);
    setIsAnalyzing(true);
    setStages({ ...INITIAL_STAGES, extract: "running" });
    setStatusMessage("Uploading PDF and starting Python agent pipeline...");

    try {
      const formData = new FormData();
      formData.append("resume", selectedFile);
      formData.append("jobDescription", jobDescription);

      const endpoint = process.env.NEXT_PUBLIC_ANALYZE_ENDPOINT || "/api/analyze";
      const response = await fetch(endpoint, {
        method: "POST",
        body: formData,
      });

      const contentType = response.headers.get("content-type") ?? "";

      if (!response.ok && contentType.includes("application/json")) {
        const errPayload = (await response.json()) as { error?: string };
        throw new Error(errPayload.error || "Analysis request failed.");
      }

      if (!response.body) {
        throw new Error("Streaming response body was unavailable.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;

          const evt = JSON.parse(trimmed) as PipelineStreamEvent;
          if (evt.type === "stage" && evt.stage && evt.status) {
            const stageKey = evt.stage;
            const stageStatus = evt.status;
            setStages((prev) => ({
              ...prev,
              [stageKey]: stageStatus,
            }));
            if (evt.message) {
              setStatusMessage(evt.message);
            }
          } else if (evt.type === "result" && evt.data) {
            setResult(evt.data);
          } else if (evt.type === "error") {
            throw new Error(evt.message || "Agent pipeline encountered an error.");
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleLoadDemo = () => {
    setError(null);
    setResult(DEMO_ANALYSIS_RESULT);
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
    setStages(INITIAL_STAGES);
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top Studio Header */}
      <header className="border-b border-slate-200/80 bg-white/75 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
              <Image
                src="/internova-logo.jpg"
                alt="Internova logo"
                width={44}
                height={44}
                priority
                className="h-full w-full object-contain p-0.5"
              />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                Internova
              </h1>
              <p className="text-xs text-slate-500">
                Resume Intelligence • Skill Gap Matrix • Live Internship Matcher
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 sm:inline-flex">
              <Layers className="h-3.5 w-3.5 text-indigo-600" />
              6-Agent Pipeline
            </span>
            {result && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                New Scan
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-7 px-4 py-8 sm:px-6 lg:px-8">
        {/* Hero Intro */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Powered by LangChain + Groq + Tavily Python Agents
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Turn any resume into an ATS-ready, high-signal application.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-slate-500">
            Upload a PDF resume and paste your target job description to benchmark ATS fit, rewrite
            bullets, prioritize missing skills, and discover matching internships.
          </p>
        </motion.div>

        {/* Upload & Job Description Workspace */}
        <UploadWorkspace
          selectedFile={selectedFile}
          onFileSelect={setSelectedFile}
          jobDescription={jobDescription}
          onJobDescriptionChange={setJobDescription}
          onAnalyze={handleAnalyze}
          onLoadDemo={handleLoadDemo}
          isAnalyzing={isAnalyzing}
        />

        {/* Error Callout */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                <div>
                  <p className="font-bold">Could not complete live Python analysis</p>
                  <p className="mt-1 whitespace-pre-wrap font-mono text-xs text-rose-800">
                    {error}
                  </p>
                  <p className="mt-2 text-xs text-rose-700">
                    Make sure Python dependencies from <code className="font-mono">requirements.txt</code>{" "}
                    and your <code className="font-mono">.env</code> keys (
                    <code className="font-mono">GROQ_API_KEY</code>,{" "}
                    <code className="font-mono">TAVILY_API_KEY</code>) are available, or preview
                    the UI with Demo Mode.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLoadDemo}
                className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-rose-700"
              >
                Load Demo Report Instead
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Live Agent Pipeline Progress */}
        <AnimatePresence>
          {isAnalyzing && <PipelineStepper stages={stages} statusMessage={statusMessage} />}
        </AnimatePresence>

        {/* Results Dashboard */}
        <AnimatePresence>{result && <ResultsDashboard data={result} />}</AnimatePresence>
      </main>
    </div>
  );
}
