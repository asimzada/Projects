import { spawn } from "node:child_process";

const isWindows = process.platform === "win32";
const command = isWindows ? "vercel.cmd" : "vercel";
const child = spawn(command, ["dev", "--local"], {
  shell: isWindows,
  stdio: "inherit"
});

child.on("error", (error) => {
  console.error(`Unable to start Vercel CLI: ${error.message}`);
  process.exitCode = 1;
});

child.on("exit", (code, signal) => {
  process.exitCode = code ?? (signal ? 1 : 0);
});
