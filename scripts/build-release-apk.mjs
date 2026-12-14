import { execSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(__dirname, "..");
const androidRoot = path.join(frontendRoot, "android");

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

const keystoreProps = path.join(androidRoot, "keystore.properties");
const keystoreFile = path.join(androidRoot, "keystore", "sabeelkids-release.jks");
if (!fs.existsSync(keystoreProps) || !fs.existsSync(keystoreFile)) {
  throw new Error(
    "Missing android/keystore.properties or android/keystore/sabeelkids-release.jks"
  );
}

console.log("Building signed release APK...");
execSync(
  os.platform() === "win32" ? "gradlew.bat :app:assembleRelease --no-daemon" : "./gradlew :app:assembleRelease --no-daemon",
  {
    cwd: androidRoot,
    stdio: "inherit",
    env: process.env,
  }
);

const releaseApk = path.join(
  androidRoot,
  "app",
  "build",
  "outputs",
  "apk",
  "release",
  "app-release.apk"
);
const dest = path.join(frontendRoot, "public", "downloads", "sabeel-kids.apk");

if (!fs.existsSync(releaseApk)) {
  throw new Error(`Release APK not found at ${releaseApk}`);
}

fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.copyFileSync(releaseApk, dest);

const debugCopy = path.join(frontendRoot, "public", "downloads", "app-debug.apk");
if (fs.existsSync(debugCopy)) {
  fs.unlinkSync(debugCopy);
}

const stat = fs.statSync(dest);
console.log(`Signed APK ready: ${dest}`);
console.log(`Size: ${(stat.size / (1024 * 1024)).toFixed(2)} MB`);
console.log(`Modified: ${stat.mtime.toISOString()}`);
