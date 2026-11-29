"use client";

import { alpha, Box, keyframes, Stack } from "@mui/material";
import Image from "next/image";
import { useRouter } from "next/navigation";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import type { VideoData } from "../../navbarTypes";
import CatalogueVideoStats from "./CatalogueVideoStats";
import VideoProgressBar from "./VideoProgressBar";

const playButtonWave = keyframes`
  0% {
    transform: scale(1);
    opacity: 0.7;
  }
  100% {
    transform: scale(1.85);
    opacity: 0;
  }
`;

export default function AppCataloguePageCard({ video }: { video: VideoData }) {
  const router = useRouter();
  const openVideo = () => {
    router.push(`/app/watch/${video._id}`);
  };

  return (
    <Stack
      tabIndex={0}
      aria-label={`catalogue page card ${video.title}`}
      role="button"
      sx={{
        position: "relative",
        width: "100%",
        borderRadius: 6,
        boxShadow: 3,
        overflow: "hidden",
        bgcolor: "white",
        "&:hover": {
          boxShadow: (theme) =>
            `0px 2px 10px 1px ${theme.palette.primary.main}`,
          "& .app-catalogue-page-image": {
            transition: "all 0.3s ease",
            transform: "scale(1.1) rotate(3deg)",
          },
          "& .app-catalogue-page-play-button": {
            bgcolor: alpha("#fff", 0.85),
            scale: 1.1,
            transition: "all 0.3s ease",
          },
          "& .app-catalogue-play-wave": {
            animationName: `${playButtonWave}`,
            animationDuration: "1.45s",
            animationTimingFunction: "ease-out",
            animationIterationCount: "infinite",
          },
          "& .app-catalogue-play-wave-late": {
            animationDelay: "0.5s",
          },
        },
        transition: "all 0.35s ease",
      }}
    >
      <VideoProgressBar videoId={video._id} duration={video.duration} />

      <Stack
        onClick={openVideo}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openVideo();
          }
        }}
        sx={{
          position: "relative",
          width: "100%",
          aspectRatio: "16 / 9",
          overflow: "hidden",
          cursor: "pointer",
        }}
      >
        <Image
          className="app-catalogue-page-image"
          aria-label={`catalogue page image ${video.title}`}
          src={video.thumbnail}
          alt={video.title}
          fill
          style={{ objectFit: "contain", scale: '1.03' }}
        />
      </Stack>

      <Box
        sx={{
          position: "absolute",
          left: "50%",
          top: {
            xs: "calc(50% - 60px)",
            sm: "calc(50% - 60px)",
            lg: "calc(50% - 68px)",
          },
          width: { xs: 64, sm: 68, lg: 75 },
          height: { xs: 64, sm: 68, lg: 75 },
          transform: "translateX(-50%)",
        }}
      >
        {[
          "app-catalogue-play-wave",
          "app-catalogue-play-wave app-catalogue-play-wave-late",
        ].map((waveClass) => (
          <Box
            key={waveClass}
            aria-hidden
            className={waveClass}
            sx={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              border: "2px solid",
              borderColor: "primary.main",
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.12),
              transform: "scale(1)",
              transformOrigin: "center",
              opacity: 0,
              pointerEvents: "none",
            }}
          />
        ))}
        <Box
          className="app-catalogue-page-play-button"
          onClick={openVideo}
          sx={{
            position: "relative",
            zIndex: 1,
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            boxShadow: 5,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            bgcolor: alpha("#fff", 0.7),
            cursor: "pointer",
          }}
        >
          <PlayArrowRoundedIcon
            sx={{
              fontSize: { xs: 54, md: 48, lg: 54, xl: 64 },
              color: "primary.main",
            }}
          />
        </Box>
      </Box>

      <Stack
        direction="row"
        sx={{
          width: "100%",
          gap: 1,
          alignItems: "center",
        }}
      >
        <Stack
          sx={{
            width: "100%",
            bgcolor: "#F9F9F9",
            borderRadius: "0px 0px 24px 24px",
            border: "3px solid #fff",
            boxShadow: "0px 0px 15px 10px rgba(0, 0, 0, 0.5)",
            justifyContent: "center",
            position: "relative",
            pt: { xs: 1, sm: 1 },
            pb: { xs: 0, sm: 0 },
          }}
        >
          <Stack
            sx={{
              position: "relative",
              flexDirection: "row",
              gap: { xs: 0.5, sm: 1, lg: 1.5 },
              mt: -1,
              justifyContent: "center",
            }}
          >
            <CatalogueVideoStats video={video} variant="page" />
          </Stack>
        </Stack>
      </Stack>
    </Stack>
  );
}
