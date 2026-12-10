import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

if (process.platform === "win32") {
  spawnSync("powershell.exe", [
    "-NoProfile",
    "-Command",
    "Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }",
  ], { stdio: "ignore" });
}

const viteBin = "node_modules/vite/bin/vite.js";
if (!existsSync(viteBin)) {
  console.error("Vite is not installed. Run npm ci and try again.");
  process.exit(1);
}

const vite = spawn(process.execPath, [viteBin], {
  stdio: "inherit",
  env: process.env,
});

vite.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 0);
});
