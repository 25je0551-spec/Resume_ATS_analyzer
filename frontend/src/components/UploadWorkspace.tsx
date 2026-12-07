"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import {
  UploadCloud,
  FileText,
  X,
  Sparkles,
  Play,
  Briefcase,
  ArrowRight,
} from "lucide-react";
import { SAMPLE_JOB_DESCRIPTIONS } from "@/lib/sample-data";

interface UploadWorkspaceProps {
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  jobDescription: string;
  onJobDescriptionChange: (value: string) => void;
  onAnalyze: () => void;
  onLoadDemo: () => void;
  isAnalyzing: boolean;
}

export function UploadWorkspace({
  selectedFile,
  onFileSelect,
  jobDescription,
  onJobDescriptionChange,
  onAnalyze,
  onLoadDemo,
  isAnalyzing,
}: UploadWorkspaceProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const handleFiles = (files: FileList | null) => {
    setFileError(null);
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
      setFileError("Please choose a valid PDF file (.pdf).");
      return;
    }
    onFileSelect(file);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const canAnalyze = Boolean(selectedFile) && jobDescription.trim().length > 0 && !isAnalyzing;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-3xl border border-slate-200/90 bg-white/90 p-5 shadow-xl shadow-slate-900/[0.04] backdrop-blur-md sm:p-7"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: PDF Resume Dropzone */}
        <div className="flex flex-col lg:col-span-5">
          <div className="mb-2.5 flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-indigo-50 font-mono text-[11px] text-indigo-700">
                01
              </span>
              Upload Resume (PDF)
            </label>
            {selectedFile && (
              <button
                type="button"
                onClick={() => onFileSelect(null)}
                disabled={isAnalyzing}
                className="text-xs font-medium text-slate-400 transition hover:text-rose-600 disabled:opacity-50"
              >
                Clear file
              </button>
            )}
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFiles(e.dataTransfer.files);
            }}
            onClick={() => !isAnalyzing && inputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && !isAnalyzing) {
                inputRef.current?.click();
              }
            }}
            className={`group relative flex flex-1 min-h-[224px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-all ${
              isDragging
                ? "border-indigo-500 bg-indigo-50/70 ring-4 ring-indigo-500/10"
                : selectedFile
                ? "border-emerald-300 bg-emerald-50/40 hover:border-emerald-400"
                : "border-slate-200 bg-slate-50/60 hover:border-indigo-300 hover:bg-indigo-50/30"
            } ${isAnalyzing ? "pointer-events-none opacity-70" : ""}`}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />

            {selectedFile ? (
              <motion.div
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex w-full flex-col items-center gap-3"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20">
                  <FileText className="h-6 w-6" />
                </div>
                <div className="max-w-full px-2">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {selectedFile.name}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-emerald-700">
                    {formatFileSize(selectedFile.size)} • Ready for PyMuPDF extraction
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onFileSelect(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-xs transition hover:border-rose-200 hover:text-rose-600"
                >
                  <X className="h-3.5 w-3.5" />
                  Replace PDF
                </button>
              </motion.div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-indigo-600 shadow-xs transition-transform group-hover:-translate-y-0.5">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Drop your PDF resume here
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    or <span className="font-semibold text-indigo-600">browse files</span> from
                    your computer
                  </p>
                </div>
                <span className="rounded-full bg-slate-200/70 px-2.5 py-0.5 font-mono text-[11px] text-slate-600">
                  PDF format • Parsed locally via fitz
                </span>
              </div>
            )}
          </div>

          {fileError && <p className="mt-2 text-xs font-medium text-rose-600">{fileError}</p>}
        </div>

        {/* Right: Job Description Input */}
        <div className="flex flex-col lg:col-span-7">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <label
              htmlFor="job-description"
              className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-indigo-50 font-mono text-[11px] text-indigo-700">
                02
              </span>
              Target Job Description
            </label>
            {jobDescription.trim().length > 0 && (
              <button
                type="button"
                onClick={() => onJobDescriptionChange("")}
                disabled={isAnalyzing}
                className="text-xs font-medium text-slate-400 transition hover:text-rose-600 disabled:opacity-50"
              >
                Clear text
              </button>
            )}
          </div>

          <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
            {SAMPLE_JOB_DESCRIPTIONS.map((preset) => {
              const isSelected = jobDescription.trim() === preset.text.trim();
              return (
                <button
                  key={preset.label}
                  type="button"
                  title={preset.role}
                  disabled={isAnalyzing}
                  onClick={() => onJobDescriptionChange(preset.text)}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition disabled:opacity-50 ${
                    isSelected
                      ? "border-indigo-400 bg-indigo-50 text-indigo-700 shadow-2xs"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                  }`}
                >
                  <Briefcase className="h-3 w-3" />
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="relative flex flex-1 flex-col">
            <textarea
              id="job-description"
              value={jobDescription}
              onChange={(e) => onJobDescriptionChange(e.target.value)}
              disabled={isAnalyzing}
              placeholder="Paste the full target role responsibilities, required skills, and qualifications..."
              className="min-h-[224px] w-full flex-1 resize-y rounded-2xl border border-slate-200 bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 disabled:opacity-60"
            />
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
              <span>Evaluated across ATS audit, skill gap matrix, and bullet coaching</span>
              <span className="font-mono">{jobDescription.length} chars</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
        <button
          type="button"
          onClick={onLoadDemo}
          disabled={isAnalyzing}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50"
        >
          <Play className="h-3.5 w-3.5 text-indigo-600" />
          Preview Interactive Demo Report
        </button>

        <motion.button
          type="button"
          whileHover={canAnalyze ? { scale: 1.015 } : undefined}
          whileTap={canAnalyze ? { scale: 0.985 } : undefined}
          onClick={onAnalyze}
          disabled={!canAnalyze}
          className="inline-flex items-center gap-2.5 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/15 transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
        >
          <Sparkles className="h-4 w-4" />
          {isAnalyzing ? "Running Agent Pipeline..." : "Analyze Resume"}
          <ArrowRight className="h-4 w-4" />
        </motion.button>
      </div>
    </motion.section>
  );
}
