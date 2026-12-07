import { spawn } from "node:child_process";
import fsSync from "node:fs";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

function resolvePythonExecutable(): string {
  if (process.env.PYTHON_PATH && process.env.PYTHON_PATH.trim().length > 0) {
    return process.env.PYTHON_PATH.trim();
  }

  const isWin = process.platform === "win32";
  const relPy = isWin ? path.join("Scripts", "python.exe") : path.join("bin", "python");

  if (process.env.VIRTUAL_ENV) {
    const activePy = path.join(process.env.VIRTUAL_ENV, relPy);
    if (fsSync.existsSync(activePy)) {
      return activePy;
    }
  }

  const venvCandidates = [
    path.resolve(process.cwd(), "..", "venv", relPy),
    path.resolve(process.cwd(), "..", ".venv", relPy),
    path.resolve(process.cwd(), "..", "..", "venv", relPy),
    path.resolve(process.cwd(), "..", "..", "..", "venv", relPy),
  ];

  for (const candidate of venvCandidates) {
    if (fsSync.existsSync(/*turbopackIgnore: true*/ candidate)) {
      return candidate;
    }
  }

  return isWin ? "python" : "python3";
}

export async function POST(request: Request) {
  if (process.env.VERCEL) {
    return Response.json(
      { error: "On Vercel, requests should target /api/py_analyze." },
      { status: 400 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("resume");
  const jobDescription = formData.get("jobDescription");

  if (!(file instanceof File)) {
    return Response.json({ error: "Please upload a valid PDF resume." }, { status: 400 });
  }

  if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
    return Response.json({ error: "Only PDF resumes are supported." }, { status: 400 });
  }

  if (typeof jobDescription !== "string" || !jobDescription.trim()) {
    return Response.json({ error: "Please provide a target job description." }, { status: 400 });
  }

  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "ats-resume-"));
  const pdfPath = path.join(tempDir, "resume.pdf");
  const jdPath = path.join(tempDir, "job_description.txt");

  try {
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(pdfPath, fileBuffer);
    await fs.writeFile(jdPath, jobDescription, "utf-8");

    const pythonCmd = resolvePythonExecutable();

    const stream = new ReadableStream({
      start(controller) {
        const encoder = new TextEncoder();
        let closed = false;

        const sendLine = (obj: unknown) => {
          if (closed) return;
          controller.enqueue(encoder.encode(`${JSON.stringify(obj)}\n`));
        };

        const cleanup = async () => {
          try {
            await fs.rm(tempDir, { recursive: true, force: true });
          } catch {
            // ignore cleanup errors
          }
        };

        const scriptPath = /*turbopackIgnore: true*/ path.join(
          process.cwd(),
          "scripts",
          "analyze_bridge.py"
        );
        const parentCwd = /*turbopackIgnore: true*/ path.resolve(process.cwd(), "..");
        const child = spawn(/*turbopackIgnore: true*/ pythonCmd, [scriptPath, pdfPath, jdPath], {
          cwd: parentCwd,
          env: {
            ...process.env,
            PYTHONUNBUFFERED: "1",
            PYTHONIOENCODING: "utf-8",
          },
        });

        let stdoutBuffer = "";
        let stderrBuffer = "";
        let emittedTerminal = false;

        child.stdout.on("data", (chunk: Buffer) => {
          stdoutBuffer += chunk.toString("utf-8");
          const lines = stdoutBuffer.split(/\r?\n/);
          stdoutBuffer = lines.pop() ?? "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;
            try {
              const parsed = JSON.parse(trimmed);
              if (parsed.type === "result" || parsed.type === "error") {
                emittedTerminal = true;
              }
              sendLine(parsed);
            } catch {
              // ignore non-JSON debug output from libraries
            }
          }
        });

        child.stderr.on("data", (chunk: Buffer) => {
          stderrBuffer += chunk.toString("utf-8");
        });

        child.on("error", async (err) => {
          if (!emittedTerminal) {
            sendLine({
              type: "error",
              message: `Failed to start Python (${pythonCmd}): ${err.message}`,
            });
            emittedTerminal = true;
          }
          await cleanup();
          if (!closed) {
            closed = true;
            controller.close();
          }
        });

        child.on("close", async (code) => {
          if (stdoutBuffer.trim()) {
            try {
              const parsed = JSON.parse(stdoutBuffer.trim());
              if (parsed.type === "result" || parsed.type === "error") {
                emittedTerminal = true;
              }
              sendLine(parsed);
            } catch {
              // ignore trailing non-JSON
            }
          }

          if (!emittedTerminal && code !== 0) {
            const cleanErr = stderrBuffer.trim().split(/\r?\n/).slice(-6).join("\n");
            sendLine({
              type: "error",
              message:
                cleanErr ||
                `Python backend exited with code ${code}. Ensure Python dependencies (requirements.txt) and .env API keys (GROQ_API_KEY, TAVILY_API_KEY) are configured.`,
            });
          }

          await cleanup();
          if (!closed) {
            closed = true;
            controller.close();
          }
        });
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (err) {
    await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
    return Response.json(
      { error: err instanceof Error ? err.message : "Failed to initialize analysis." },
      { status: 500 }
    );
  }
}
