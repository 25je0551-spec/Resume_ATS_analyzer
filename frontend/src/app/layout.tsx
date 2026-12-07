import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Internova — AI Resume Analyzer & Internship Matcher",
  description:
    "Multi-agent ATS resume evaluation, skill gap prioritization, AI bullet rewriting, and live internship matching.",
  icons: {
    icon: "/internova-logo.jpg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-studio-grid text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
        {children}
      </body>
    </html>
  );
}
