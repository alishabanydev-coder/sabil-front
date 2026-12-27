import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";

export const APP_UPDATE_JSON_PATH = "/app-update.json";
export const APP_UPDATE_DISMISS_KEY = "sabeelKidsUpdateDismissedVersion";

export type AppUpdateInfo = {
  versionCode: number;
  versionName: string;
};

export async function fetchAppUpdateInfo(): Promise<AppUpdateInfo | null> {
  try {
    const response = await fetch(APP_UPDATE_JSON_PATH, {
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as Partial<AppUpdateInfo>;
    const versionCode = Number(data.versionCode);

    if (!Number.isFinite(versionCode) || versionCode <= 0) {
      return null;
    }

    return {
      versionCode,
      versionName:
        typeof data.versionName === "string" && data.versionName
          ? data.versionName
          : String(versionCode),
    };
  } catch {
    return null;
  }
}

export async function getInstalledAppVersionCode() {
  if (!Capacitor.isNativePlatform()) {
    return null;
  }

  try {
    const info = await App.getInfo();
    const versionCode = Number(info.build);
    return Number.isFinite(versionCode) ? versionCode : null;
  } catch {
    return null;
  }
}

export async function getAvailableAppUpdate(): Promise<AppUpdateInfo | null> {
  const [latest, installedVersionCode] = await Promise.all([
    fetchAppUpdateInfo(),
    getInstalledAppVersionCode(),
  ]);

  if (
    !latest ||
    installedVersionCode === null ||
    installedVersionCode >= latest.versionCode
  ) {
    return null;
  }

  return latest;
}

export function wasUpdateDismissed(versionCode: number) {
  try {
    return localStorage.getItem(APP_UPDATE_DISMISS_KEY) === String(versionCode);
  } catch {
    return false;
  }
}

export function dismissUpdate(versionCode: number) {
  try {
    localStorage.setItem(APP_UPDATE_DISMISS_KEY, String(versionCode));
  } catch {
    // Ignore storage failures; the dialog can show again next launch.
  }
}
