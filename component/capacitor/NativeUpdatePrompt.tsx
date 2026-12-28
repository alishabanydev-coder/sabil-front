"use client";

import { useCallback, useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import UpdateModal from "@/component/appCatalogue/component/UpdateModal/UpdateModal";
import {
  dismissUpdate,
  getAvailableAppUpdate,
  wasUpdateDismissed,
  type AppUpdateInfo,
} from "@/lib/appUpdate";

export default function NativeUpdatePrompt() {
  const [updateInfo, setUpdateInfo] = useState<AppUpdateInfo | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    let cancelled = false;

    const checkForUpdate = async () => {
      const latest = await getAvailableAppUpdate();

      if (cancelled || !latest || wasUpdateDismissed(latest.versionCode)) {
        return;
      }

      setUpdateInfo(latest);
      setOpen(true);
    };

    void checkForUpdate();

    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void checkForUpdate();
      }
    };

    document.addEventListener("visibilitychange", onVisible);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen && updateInfo) {
        dismissUpdate(updateInfo.versionCode);
      }
      setOpen(nextOpen);
    },
    [updateInfo]
  );

  if (!updateInfo) {
    return null;
  }

  return (
    <UpdateModal openUpdateModal={open} setOpenUpdateModal={handleOpenChange} />
  );
}
