import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const javaHome =
  process.env.JAVA_HOME ||
  "C:\\Program Files\\Android\\Android Studio\\jbr";
const androidHome =
  process.env.ANDROID_HOME ||
  path.join(os.homedir(), "AppData", "Local", "Android", "Sdk");

process.env.JAVA_HOME = javaHome;
process.env.ANDROID_HOME = androidHome;
process.env.Path = [
  path.join(javaHome, "bin"),
  path.join(androidHome, "platform-tools"),
  process.env.Path || "",
].join(path.delimiter);

const adb = path.join(
  androidHome,
  "platform-tools",
  os.platform() === "win32" ? "adb.exe" : "adb"
);

const apkPath = path.join(
  "android",
  "app",
  "build",
  "outputs",
  "apk",
  "debug",
  "app-debug.apk"
);

function getPhoneTarget() {
  const output = execSync(`"${adb}" devices`, { encoding: "utf8" });
  const target = output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.endsWith("\tdevice") || /\sdevice$/.test(line))
    .map((line) => line.split(/\s+/)[0])
    .find((id) => id && id !== "List" && !id.startsWith("emulator-"));

  return target;
}

function tunnelIsUp() {
  const listed = execSync(`"${adb}" reverse --list`, { encoding: "utf8" });
  return listed.includes("tcp:3000") && listed.includes("tcp:5000");
}

function ensureReverse() {
  execSync("node scripts/adb-reverse.mjs", {
    stdio: "inherit",
    env: process.env,
  });
  if (!tunnelIsUp()) {
    throw new Error(
      "USB port forward did not stick. Unplug the phone, accept the USB debugging prompt, and run this again."
    );
  }
}

// Model is downloaded on-device on first mic use (keeps APK small).
// Optional offline/dev bundling: npm run vosk:model

execSync("node scripts/cap-sync-phone.mjs", {
  stdio: "inherit",
  env: process.env,
});

const target = getPhoneTarget();
if (!target) {
  throw new Error(
    "No USB phone found. Plug it in, enable USB debugging, tap Allow, then run this again."
  );
}

ensureReverse();

console.log(`Building debug APK for ${target}`);
// Avoid `npx cap run` deploy on Realme/OPPO: it can report success while the
// package lands on system_clone (user 10) and never appears on the Owner home screen.
execSync(
  process.platform === "win32"
    ? "android\\gradlew.bat -p android assembleDebug"
    : "./android/gradlew -p android assembleDebug",
  { stdio: "inherit", env: process.env }
);

if (!existsSync(apkPath)) {
  throw new Error(`Debug APK not found at ${apkPath}`);
}

console.log("Installing on Owner profile (user 0)…");
execSync(`"${adb}" install -r -g --user 0 "${apkPath}"`, {
  stdio: "inherit",
  env: process.env,
});

const installed = execSync(
  `"${adb}" shell pm path --user 0 com.sabeelkids.app`,
  { encoding: "utf8", env: process.env }
).trim();
if (!installed) {
  throw new Error(
    "APK install reported success but com.sabeelkids.app is missing on user 0."
  );
}
console.log(installed);

console.log("Launching Sabeel Kids…");
execSync(
  `"${adb}" shell am start --user 0 -n com.sabeelkids.app/.MainActivity`,
  { stdio: "inherit", env: process.env }
);

if (!tunnelIsUp()) {
  console.log("USB tunnel dropped. Restoring it for the open app.");
  ensureReverse();
}
