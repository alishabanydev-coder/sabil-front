"use client";

import {
  // Box,
  // Button,
  CircularProgress,
  Divider,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import WatchPlyrPlayer, { FULLSCREEN_ANIM_MS } from "./WatchPlyrPlayer";
// import MovieRoundedIcon from "@mui/icons-material/MovieRounded";
import WatchRelatedRail from "./WatchRelatedRail";
import { useWatchPage } from "@/component/appCatalogue/hooks/useWatchPage";
import { useNativeApp } from "@/lib/capacitor/nativeApp";

const PLAYER_FLEX = 7;
const RAIL_FLEX = 3;

type WatchPageProps = {
  videoId: string;
};

const WatchPage = ({ videoId }: WatchPageProps) => {
  const isNative = useNativeApp();
  const {
    video,
    status,
    errorMessage,
    relatedVideos,
    relatedLoading,
    videoUrl,
    hasVideoUrl,
    videoThumbnail,
    nativeBelowShift,
    setNativeBelowShift,
  } = useWatchPage(videoId);

  const expandShiftSx = {
    transform: `translate3d(0, ${nativeBelowShift}px, 0)`,
    transition: `transform ${FULLSCREEN_ANIM_MS}ms ${
      nativeBelowShift > 0 ? "ease-out" : "ease-in"
    }`,
  };

  const dividerShadowHeight = isNative ? 5 : 12;
  const dividerLineSx = {
    borderColor: "primary.main",
    borderTopWidth: 1,
    borderTopStyle: "solid" as const,
    boxSizing: "border-box" as const,
    height: dividerShadowHeight + 1,
    alignSelf: "center",
    transform: `translateY(${dividerShadowHeight / 2}px)`,
    background: (theme) =>
      `linear-gradient(to bottom, ${theme.palette.primary.main}44, transparent)`,
    backgroundClip: "padding-box",
    pointerEvents: "none" as const,
  };

  return (
    <Stack
      sx={{
        height: isNative ? "100%" : { xs: "100dvh", sm: "100dvh", md: "100vh" },
        maxHeight: isNative
          ? "100%"
          : { xs: "100dvh", sm: "100dvh", md: "none" },
        minHeight: 0,
        boxSizing: "border-box",
        mt: 0,
        pt: { xs: isNative ? 0 : "60px", sm: isNative ? 0 : "60px", md: 0 },
        justifyContent: isNative ? "flex-end" : { xs: "flex-start", sm: "end" },
        alignItems: isNative ? "center" : { xs: "stretch", sm: "end" },
        flexDirection: "column",
        gap: isNative ? 0.3 : { xs: 0, md: 1 },
        // overflow: "hidden",
      }}
    >
      <Stack
        sx={{
          flex: isNative
            ? `${PLAYER_FLEX} 1 0`
            : { xs: "0 0 auto", sm: `${PLAYER_FLEX} 1 0` },
          minHeight: isNative ? 0 : { xs: "auto", sm: 0 },
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 1,
          py: isNative ? 0 : 1,
          // overflow: isNative ? "hidden" : { xs: "visible", sm: "hidden" },
          px: isNative ? 2 : { xs: 2, md: 0 },
        }}
      >
        <Stack
          sx={{
            position: "relative",
            flex: isNative ? 1 : { xs: "0 0 auto", sm: 1 },
            minHeight: isNative ? 0 : { xs: "auto", sm: 0 },
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pt: isNative ? 0.5 : 0,
            containerType: isNative ? undefined : { lg: "size" },
          }}
        >
          <Stack
            sx={{
              position: "relative",
              borderRadius: isNative ? 4 : { xs: 4, md: 0 },
              overflow: isNative ? "hidden" : { xs: "hidden", md: "visible" },
              display: "inline-flex",
              flexDirection: "column",
              alignItems: "stretch",
              width: isNative
                ? "auto"
                : {
                    xs: "100%",
                    md: "calc(100% - 240px)",
                    lg: "auto",
                  },
              maxWidth: isNative
                ? "100%"
                : {
                    xs: "100%",
                    md: "none",
                    lg: "calc(100% - 300px)",
                  },
              height: isNative
                ? "100%"
                : {
                    xs: "auto",
                    md: "auto",
                    lg: "min(100cqh, calc((100cqw - 300px) * 9 / 16))",
                  },
              maxHeight: isNative ? undefined : { lg: "100%" },
              aspectRatio: "16 / 9",
              gap: 1,
            }}
          >
            <Stack
              sx={{
                position: "relative",
                flex: isNative
                  ? "0 1 auto"
                  : { xs: "0 0 auto", sm: "0 0 auto", md: 1 },
                minHeight: 0,
                width: isNative ? "auto" : "100%",
                height: isNative
                  ? "100%"
                  : { xs: "auto", sm: "auto", md: "100%", lg: "100%" },
                maxHeight: "100%",
                maxWidth: "100%",
                aspectRatio: "16 / 9",
                borderRadius: 4,
                overflow: "hidden",
              }}
            >
              {status === "loading" ? (
                <>
                  <Skeleton
                    animation="wave"
                    variant="rectangular"
                    sx={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      borderRadius: 4,
                    }}
                  />
                  <Stack
                    sx={{
                      position: "absolute",
                      inset: 0,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <CircularProgress
                      size={100}
                      sx={{ color: "primary.light" }}
                    />
                  </Stack>
                </>
              ) : hasVideoUrl ? (
                <Stack
                  sx={{
                    position: "relative",
                    width: "100%",
                    height: "100%",
                    bgcolor: "#000",
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 4,
                    overflow: "hidden",
                  }}
                >
                  <WatchPlyrPlayer
                    url={videoUrl}
                    videoId={video?._id || videoId}
                    duration={video?.duration}
                    thumbnail={videoThumbnail}
                    title={video?.title}
                    likeCount={
                      (Number(video?.localLikeCount) || 0) +
                      (Number(video?.likeCount) || 0)
                    }
                    saveCount={Number(video?.saveCount) || 0}
                    isNative={isNative}
                    onNativeBelowShift={setNativeBelowShift}
                  />
                </Stack>
              ) : (
                <Stack
                  sx={{
                    width: "100%",
                    height: "100%",
                    justifyContent: "center",
                    alignItems: "center",
                    bgcolor: "black",
                    px: 2,
                  }}
                >
                  <Typography sx={{ color: "white", textAlign: "center" }}>
                    {status === "error"
                      ? errorMessage
                      : "No video URL was provided for this breakdown."}
                  </Typography>
                </Stack>
              )}
            </Stack>
          </Stack>
        </Stack>
      </Stack>

      <Divider
        component="div"
        sx={{
          position: "relative",
          flexShrink: 0,
          width: "100%",
          zIndex: 2,
          borderBottomWidth: 0,
          height: dividerShadowHeight + 1,
          ...expandShiftSx,
          "&::before": {
            content: '""',
            display: "block",
            width: "100%",
            ...dividerLineSx,
          },
        }}
      />
      {/* Restore as Divider children when the Season button is ready,
          and move dividerLineSx back onto "&::before" / "&::after".
      <Button
        variant="outlined"
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 1,
          px: 3,
          py: 1,
          color: "primary.main",
          borderColor: "primary.main",
          borderWidth: 1,
          boxShadow: (theme) => `0 2px 8px 0 ${theme.palette.primary.main}`,
          borderRadius: 6,
          fontSize: { xs: 14, sm: 16, md: 18, lg: 20, xl: 22 },
          fontWeight: 900,
          lineHeight: 1,
        }}
      >
        <MovieRoundedIcon sx={{ fontSize: { xs: 20, sm: 24, md: 30, lg: 32, xl: 34 } }} />
        Season
        <Box
          sx={{
            backgroundColor: "primary.main",
            borderRadius: 2.5,
            width: 26,
            height: 24,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontSize: { xs: 12, sm: 14, md: 16, lg: 18, xl: 20 },
            fontWeight: 800,
          }}
        >
          1
        </Box>
      </Button>
      */}

      <Stack
        sx={{
          flex: isNative
            ? `${RAIL_FLEX} 1 0`
            : { xs: "1 1 0", sm: `${RAIL_FLEX} 1 0` },
          minHeight: 0,
          width: "100%",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          ...expandShiftSx,
        }}
      >
        <WatchRelatedRail
          isNative={isNative}
          videos={relatedVideos}
          isLoading={relatedLoading || status === "loading"}
        />
      </Stack>
    </Stack>
  );
};

export default WatchPage;
