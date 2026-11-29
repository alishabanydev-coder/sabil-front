"use client";

import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import { Box, keyframes } from "@mui/material";

type PlayIconSize =
  | number
  | string
  | {
      xs?: number | string;
      sm?: number | string;
      md?: number | string;
      lg?: number | string;
      xl?: number | string;
    };

type WatchPlayerPlayIconProps = {
  width?: PlayIconSize;
  fontSize?: PlayIconSize;
};

const defaultSize: PlayIconSize = { xs: 64, sm: 80, md: 86, lg: 92, xl: 96 };
const iconSize: PlayIconSize = { xs: 50, sm: 54, md: 84, lg: 90, xl: 94 };

export const watchPlayerPlayIconHostClass = "watch-player-play-icon-host";

const pulseRing = keyframes`
  0% {
    transform: scale(0.95);
    opacity: 0.7;
  }
  70% {
    transform: scale(1.45);
    opacity: 0;
  }
  100% {
    transform: scale(1.45);
    opacity: 0;
  }
`;

const WatchPlayerPlayIcon = ({
  width = defaultSize,
  fontSize = iconSize,
}: WatchPlayerPlayIconProps) => (
  <Box
    aria-hidden
    sx={{
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      zIndex: 2,
      width,
      aspectRatio: "1 / 1",
      pointerEvents: "none",
      transformStyle: "flat",
    }}
  >
    <Box
      sx={{
        position: "absolute",
        inset: 0,
        borderRadius: "50%",
        border: "30px solid",
        borderColor: "warning.main",
        transformOrigin: "center",
        animation: `${pulseRing} 1.4s ease-out infinite`,
      }}
    />
    <Box
      sx={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: "100%",
        height: "100%",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: (theme) =>
          `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
        border: "4px solid",
        borderColor: "#5e92fc",
        boxShadow: 10,
        transition: "transform 0.2s ease",
        [`.${watchPlayerPlayIconHostClass}:hover &, .react-player__preview:hover &, .watch-plyr:not(.watch-plyr--started):hover &`]:
          {
            transform: "translate(-50%, -50%) scale(1.08)",
          },
      }}
    >
      <PlayArrowRoundedIcon
        sx={{
          fontSize,
          color: "common.white",
          ml: 0,
          filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.35))",
        }}
      />
    </Box>
  </Box>
);

export default WatchPlayerPlayIcon;
