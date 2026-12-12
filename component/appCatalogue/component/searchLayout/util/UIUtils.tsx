import { keyframes } from "@emotion/react";
import { Stack, SvgIcon, SvgIconProps, Typography } from "@mui/material";
import { ReactionKind, StatConfig } from "../types/searchTypes";
import BookmarkBorderOutlinedIcon from "@mui/icons-material/BookmarkBorderOutlined";
import BookmarkOutlinedIcon from "@mui/icons-material/BookmarkOutlined";
import FavoriteBorderRoundedIcon from "@mui/icons-material/FavoriteBorderRounded";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import { useVideoReaction } from "@/component/appCatalogue/hooks/useVideoReaction";
import { useSyncExternalStore } from "react";
import { VideoData } from "../../navbarTypes";
import { compactStat } from "../../appCatalogue/component/compactStat";
import { queryWordHitsTitle } from "./spellingMatch";
import {
  getReactionsSnapshot,
  getViewTotal,
  subscribeReactions,
} from "@/lib/reactions/reactionStore";

export const openingAnimationSearchBar = keyframes({
  from: { width: 200 },
  to: { width: "100%" },
});

export const openingAnimationSuggestionStack = keyframes({
  from: { opacity: 0, transform: "translateY(-72px)" },
  to: { opacity: 1, transform: "translateY(0px)" },
});

export const searchResultIn = keyframes({
  from: { opacity: 0, transform: "translateY(12px)" },
  to: { opacity: 1, transform: "none" },
});

const micWave = keyframes({
  "0%, 100%": { transform: "scaleY(0.35)" },
  "50%": { transform: "scaleY(1)" },
});

export const waveBars = [
  { x: 2, h: 12 },
  { x: 8.2, h: 6 },
  { x: 14.4, h: 24 },
  { x: 20.6, h: 6 },
  { x: 26.8, h: 16 },
];

export function MicWaveIcon({ sx, ...props }: SvgIconProps) {
  return (
    <SvgIcon
      viewBox="0 0 32 32"
      {...props}
      sx={[
        {
          "& rect": {
            transformBox: "fill-box",
            transformOrigin: "center",
            animation: `${micWave} 0.9s ease-in-out infinite`,
          },
          "& rect:nth-of-type(2)": { animationDelay: "0.12s" },
          "& rect:nth-of-type(3)": { animationDelay: "0.24s" },
          "& rect:nth-of-type(4)": { animationDelay: "0.36s" },
          "& rect:nth-of-type(5)": { animationDelay: "0.48s" },
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {waveBars.map((bar) => (
        <rect
          key={bar.x}
          x={bar.x}
          y={(32 - bar.h) / 2}
          width={3.2}
          height={bar.h}
          rx={1.6}
        />
      ))}
    </SvgIcon>
  );
}

export const STATS: StatConfig[] = [
  {
    kind: "save",
    color: "#0F70E3",
    label: "save",
    idleIcon: BookmarkBorderOutlinedIcon,
    activeIcon: BookmarkOutlinedIcon,
  },
  {
    kind: "like",
    color: "#FB5C73",
    label: "likes",
    idleIcon: FavoriteBorderRoundedIcon,
    activeIcon: FavoriteRoundedIcon,
  },
  {
    kind: "view",
    color: "#7E4DDE",
    label: "views",
    idleIcon: VisibilityRoundedIcon,
    activeIcon: VisibilityRoundedIcon,
  },
];

export function SearchReactionStat({
  videoId,
  stat,
  count,
}: {
  videoId: string;
  stat: StatConfig;
  count: number;
}) {
  const reaction = useVideoReaction(
    videoId,
    stat.kind === "save" ? "save" : "like",
    count
  );
  const Icon = reaction.active ? stat.activeIcon : stat.idleIcon;

  return (
    <Stack
      sx={{
        flexDirection: "row",
        alignItems: "center",
        gap: 0.5,
        "& svg": {
          color: stat.color,
          fontSize: { xs: 18, sm: 20, md: 22, lg: 24, xl: 26 },
        },
        "& p": {
          fontSize: { xs: 10, sm: 12, md: 14, lg: 16 },
          fontWeight: 700,
        },
      }}
    >
      <Icon />
      <Typography>{compactStat(reaction.count)}</Typography>
    </Stack>
  );
}

export function videoStatCount(video: VideoData, kind: ReactionKind) {
  if (kind === "save") {
    return Number(video.saveCount) || 0;
  }

  if (kind === "like") {
    return (Number(video.localLikeCount) || 0) + (Number(video.likeCount) || 0);
  }

  return (Number(video.viewCount) || 0) + (Number(video.appViewCount) || 0);
}

export function SearchViewStat({
  videoId,
  stat,
  count,
}: {
  videoId: string;
  stat: StatConfig;
  count: number;
}) {
  useSyncExternalStore(subscribeReactions, getReactionsSnapshot, () => 0);
  const Icon = stat.idleIcon;

  return (
    <Stack
      sx={{
        flexDirection: "row",
        alignItems: "center",
        gap: 0.5,
        "& svg": {
          color: stat.color,
          fontSize: { xs: 18, sm: 20, md: 22, lg: 24, xl: 26 },
        },
        "& p": {
          fontSize: { xs: 10, sm: 12, md: 14, lg: 16 },
          fontWeight: 700,
        },
      }}
    >
      <Icon />
      <Typography
        variant="body1"
        sx={{ fontSize: { xs: 10, sm: 12, md: 14, lg: 16 }, fontWeight: 700 }}
      >
        {compactStat(getViewTotal(videoId, count))}
      </Typography>
    </Stack>
  );
}

export function searchRank(
  title: string,
  queryWords: string[],
  catalogueWords: ReadonlySet<string> = new Set()
) {
  const parts = title.split(/\|+/);
  const name = parts[0] ?? "";
  const detail = parts[1] ?? "";
  const hitCount = (part: string) =>
    queryWords.filter((word) => queryWordHitsTitle(word, part, catalogueWords))
      .length;
  const nameHits = hitCount(name);
  const detailHits = hitCount(detail);
  const tier = nameHits > 0 ? 0 : detailHits > 0 ? 1 : 2;
  const hits =
    tier === 0 ? nameHits : tier === 1 ? detailHits : hitCount(title);

  return { tier, hits };
}
