"use client";

import { useCallback, useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import UpdateModal from "@/component/appCatalogue/component/UpdateModal/UpdateModal";
import { getAvailableAppUpdate, type AppUpdateInfo } from "@/lib/appUpdate";

function catalogueCardsAreVisible() {
  if (document.querySelector('[aria-busy="true"]')) {
    return false;
  }

  return Boolean(
    document.querySelector('[role="button"][aria-label^="Watch "]') ||
      document.querySelector('[aria-label^="catalogue page card "]')
  );
}

function waitForCatalogueCards(signal: { cancelled: boolean }) {
  return new Promise<void>((resolve) => {
    if (catalogueCardsAreVisible()) {
      resolve();
      return;
    }

    const observer = new MutationObserver(() => {
      if (signal.cancelled) {
        observer.disconnect();
        resolve();
        return;
      }

      if (!catalogueCardsAreVisible()) {
        return;
      }

      observer.disconnect();
      resolve();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  });
}

export default function NativeUpdatePrompt() {
  const [updateInfo, setUpdateInfo] = useState<AppUpdateInfo | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    const signal = { cancelled: false };

    const checkForUpdate = async () => {
      await waitForCatalogueCards(signal);

      if (signal.cancelled) {
        return;
      }

      const latest = await getAvailableAppUpdate();

      if (signal.cancelled || !latest) {
        return;
      }

      setUpdateInfo(latest);
      setOpen(true);
    };

    void checkForUpdate();

    return () => {
      signal.cancelled = true;
    };
  }, []);

  const handleOpenChange = useCallback((nextOpen: boolean) => {
    setOpen(nextOpen);
  }, []);

  if (!updateInfo) {
    return null;
  }

  return (
    <UpdateModal openUpdateModal={open} setOpenUpdateModal={handleOpenChange} />
  );
}
