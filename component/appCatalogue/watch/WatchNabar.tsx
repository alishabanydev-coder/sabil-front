"use client";

import { useNativeApp } from "@/lib/capacitor/nativeApp";
import { ArrowBack } from "@mui/icons-material";
import { IconButton, Stack } from "@mui/material";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { shouldIgnoreWatchNavbarBack } from "../utils/suppressWatchNavbarBack";

const WatchNabar = () => {
  const router = useRouter();
  const isNative = useNativeApp();
  const wasBackgroundedRef = useRef(false);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        wasBackgroundedRef.current = true;
      }
    };

    const handlePageHide = () => {
      wasBackgroundedRef.current = true;
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, []);

  return (
    <Stack
      sx={{
        position: "absolute",
        top: { xs: 10, sm: 15 },
        left: 0,
        right: 0,
        zIndex: 100,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "start",
        px: { xs: 2, md: 3 },
      }}
    >
      <Stack
        sx={{
          "& img": {
            width: { xs: isNative ? 84 : 54, sm: 75, md: 85, lg: 100, xl: 110 },
            height: {
              xs: isNative ? 84 : 54,
              sm: 75,
              md: 85,
              lg: 100,
              xl: 110,
            },
          },
        }}
      >
        <Image src="/mobile-app-logo.jpg" alt="logo" width={80} height={80} />
      </Stack>
      <Stack>
        <IconButton
          onClick={() => {
            if (shouldIgnoreWatchNavbarBack()) {
              return;
            }

            if (isNative) {
              router.replace("/app");
              return;
            }

            if (wasBackgroundedRef.current) {
              router.replace("/app");
              return;
            }

            router.back();
          }}
          onPointerUp={(event) => {
            if (shouldIgnoreWatchNavbarBack()) {
              event.preventDefault();
              event.stopPropagation();
            }
          }}
          sx={{
            bgcolor: "secondary.main",
            color: "white",
            boxShadow: (theme) =>
              `0 2px 10px 2px ${theme.palette.secondary.main}`,
            "&:hover": {
              bgcolor: "secondary.main",
              boxShadow: (theme) =>
                `0 3px 10px 4px ${theme.palette.secondary.main}`,
              "& .MuiSvgIcon-root": {
                scale: 1.2,
                transition: "all 0.3s ease",
              },
            },
          }}
        >
          <ArrowBack
            sx={{
              fontSize: { xs: isNative ? 32 : 26, sm: 32, md: 36, lg: 45 },
            }}
          />
        </IconButton>
      </Stack>
    </Stack>
  );
};

export default WatchNabar;
