"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import { Capacitor } from "@capacitor/core";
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

  const handleLater = useCallback(() => {
    if (updateInfo) {
      dismissUpdate(updateInfo.versionCode);
    }
    setOpen(false);
  }, [updateInfo]);

  if (!updateInfo) {
    return null;
  }

  return (
    <Dialog
      open={open}
      onClose={handleLater}
      aria-labelledby="native-update-title"
      slotProps={{
        paper: {
          sx: {
            bgcolor: "#1a0a2e",
            color: "#fff",
            borderRadius: 3,
            border: "1px solid rgba(255,255,255,0.16)",
            maxWidth: 420,
            mx: 2,
          },
        },
      }}
    >
      <DialogTitle id="native-update-title" sx={{ fontWeight: 800, pb: 1 }}>
        Update available
      </DialogTitle>
      <DialogContent>
        <Typography sx={{ color: "rgba(255,255,255,0.86)" }}>
          A new Sabeel Kids version ({updateInfo.versionName}) is ready.
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={handleLater} sx={{ color: "rgba(255,255,255,0.8)" }}>
          Later
        </Button>
      </DialogActions>
    </Dialog>
  );
}
