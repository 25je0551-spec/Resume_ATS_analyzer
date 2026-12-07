"use client";

import { useEffect, useState } from "react";
import { motion, animate } from "motion/react";

interface ScoreGaugeProps {
  score: number;
  size?: number;
}

export function ScoreGauge({ score, size = 148 }: ScoreGaugeProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const [displayScore, setDisplayScore] = useState(0);

  const strokeWidth = 11;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (clamped / 100) * circumference;

  useEffect(() => {
    const controls = animate(0, clamped, {
      duration: 1.1,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayScore(Math.round(latest)),
    });
    return () => controls.stop();
  }, [clamped]);

  const tone =
    clamped >= 80
      ? {
          stroke: "#059669",
          track: "#d1fae5",
          badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
          label: "Strong Match",
        }
      : clamped >= 60
      ? {
          stroke: "#d97706",
          track: "#fef3c7",
          badge: "bg-amber-50 text-amber-700 border-amber-200",
          label: "Moderate Match",
        }
      : {
          stroke: "#e11d48",
          track: "#ffe4e6",
          badge: "bg-rose-50 text-rose-700 border-rose-200",
          label: "Needs Tuning",
        };

  return (
    <div className="flex flex-col items-center gap-2.5">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={tone.track}
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={tone.stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: targetOffset }}
            transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-3xl font-bold tracking-tight text-slate-900">
            {displayScore}
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            / 100 ATS
          </span>
        </div>
      </div>

      <span
        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tone.badge}`}
      >
        {tone.label}
      </span>
    </div>
  );
}
