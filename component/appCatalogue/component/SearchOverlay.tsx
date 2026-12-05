"use client";

import {
  Box,
  Stack,
  Typography,
  IconButton,
  Dialog,
  Fade,
  InputAdornment,
  OutlinedInput,
  SvgIcon,
  SvgIconProps,
  Button,
} from "@mui/material";
import { keyframes } from "@emotion/react";
import Image from "next/image";
import { VideoData } from "./navbarTypes";
import CloseIcon from "@mui/icons-material/Close";
import MicRoundedIcon from "@mui/icons-material/MicRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import BookmarkBorderOutlinedIcon from "@mui/icons-material/BookmarkBorderOutlined";
import BookmarkOutlinedIcon from "@mui/icons-material/BookmarkOutlined";
import FavoriteBorderRoundedIcon from "@mui/icons-material/FavoriteBorderRounded";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import { ElementType, useMemo, useState, useSyncExternalStore } from "react";
import { useVideoReaction } from "@/component/appCatalogue/hooks/useVideoReaction";
import { compactStat } from "./appCatalogue/component/compactStat";
import {
  getReactionsSnapshot,
  getViewTotal,
  subscribeReactions,
} from "@/lib/reactions/reactionStore";
import { useRouter } from "next/navigation";

const searchResultIn = keyframes({
  from: { opacity: 0, transform: "translateY(12px)" },
  to: { opacity: 1, transform: "none" },
});

const micWave = keyframes({
  "0%, 100%": { transform: "scaleY(0.35)" },
  "50%": { transform: "scaleY(1)" },
});

const waveBars = [
  { x: 2, h: 12 },
  { x: 8.2, h: 6 },
  { x: 14.4, h: 24 },
  { x: 20.6, h: 6 },
  { x: 26.8, h: 16 },
];

function MicWaveIcon({ sx, ...props }: SvgIconProps) {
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

type SearchLayoutProps = {
  isOpen: boolean;
  closeFn: () => void;
  allVideos: VideoData[];
};

type ReactionKind = "save" | "like" | "view";

type StatConfig = {
  kind: ReactionKind;
  color: string;
  label: string;
  idleIcon: ElementType<SvgIconProps>;
  activeIcon: ElementType<SvgIconProps>;
};

const STATS: StatConfig[] = [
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

const costumeList = [
  "Yusuf Aur Maryam",
  "Karbala",
  "Imam Ali",
  "story",
  "Song",
  "Panjtan",
  "Mother",
  "Eid",
];

function videoStatCount(video: VideoData, kind: ReactionKind) {
  if (kind === "save") {
    return Number(video.saveCount) || 0;
  }

  if (kind === "like") {
    return (Number(video.localLikeCount) || 0) + (Number(video.likeCount) || 0);
  }

  return (Number(video.viewCount) || 0) + (Number(video.appViewCount) || 0);
}

function SearchReactionStat({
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

function SearchViewStat({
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

function searchRank(title: string, queryWords: string[]) {
  const parts = title.split(/\|+/).map((part) => part.trim().toLowerCase());
  const name = parts[0] ?? "";
  const detail = parts[1] ?? "";
  const nameHits = queryWords.filter((part) => name.includes(part)).length;
  const detailHits = queryWords.filter((part) => detail.includes(part)).length;
  const tier = nameHits > 0 ? 0 : detailHits > 0 ? 1 : 2;
  const hits =
    tier === 0
      ? nameHits
      : tier === 1
      ? detailHits
      : queryWords.filter((part) => title.toLowerCase().includes(part)).length;

  return { tier, hits };
}

const SearchLayout = ({ isOpen, closeFn, allVideos }: SearchLayoutProps) => {
  const router = useRouter();
  const [word, setWord] = useState<string>("");
  const [listening, setListening] = useState(false);

  const closeSearchModal = () => {
    setWord("");
    setListening(false);
    closeFn();
  };

  const handleWordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setWord(event.target.value);
  };

  const query = word.trim().toLowerCase();
  const filteredVideos = useMemo(() => {
    const queryWords = query.split(/\s+/).filter(Boolean);
    if (queryWords.length === 0) {
      return [];
    }

    return allVideos
      .filter((video) => {
        const title = video.title.toLowerCase();
        return queryWords.some((part) => title.includes(part));
      })
      .sort((left, right) => {
        const leftRank = searchRank(left.title, queryWords);
        const rightRank = searchRank(right.title, queryWords);
        return leftRank.tier - rightRank.tier || rightRank.hits - leftRank.hits;
      });
  }, [allVideos, query]);

  return (
    <Dialog
      open={isOpen}
      fullScreen
      onClose={closeSearchModal}
      slots={{ transition: Fade }}
      slotProps={{
        transition: { timeout: 450 },
      }}
      sx={{
        "& .MuiDialog-paper": {
          direction: "ltr",
          background: "transparent",
        },
      }}
    >
      <Box
        sx={{
          position: "absolute",
          top: { xs: 15, md: 14, lg: 16 },
          right: { xs: 15, sm: 20, md: 25, lg: 30, xl: 36 },
        }}
      >
        <IconButton onClick={closeSearchModal}>
          <CloseIcon
            sx={{
              fontSize: { xs: 24, sm: 28, md: 32, xl: 36 },
              color: "primary.main",
            }}
          />
        </IconButton>
      </Box>

      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "rgba(250, 250, 250, 0.8)",
          overflow: "auto",
          overflowY: "auto",
          overflowX: "hidden",
        }}
      >
        <Stack
          sx={{
            position: "relative",
            width: { xs: "80%", md: "75%" },
            minHeight: filteredVideos.length === 0 ? "auto" : "100%",
            mx: "auto",
            my: filteredVideos.length === 0 ? "auto" : 0,
            pt: filteredVideos.length === 0 ? 0 : 5,
            gap: 1,
            flexShrink: 0,
          }}
        >
          <OutlinedInput
            id="outlined-basic"
            value={word}
            onChange={handleWordChange}
            placeholder="Search..."
            sx={{
              position: "sticky",
              top:
                filteredVideos.length === 0
                  ? { md: "calc(50% - 84px)", lg: "calc(50% - 72px)" }
                  : 10,
              transition: "top .3s ease",
              zIndex: 1,
              width: "100%",
              flexShrink: 0,
              borderRadius: 10,
              bgcolor: "#fff",
              "&.MuiOutlinedInput-root": {
                borderRadius: 10,
                bgcolor: "#fff",
                px: { xs: 0.8, sm: 1, md: 1.2, lg: 1.5, xl: 1.8 },
                "& input": {
                  fontSize: { xs: 16, sm: 20, md: 22, lg: 24, xl: 26 },
                  height: { xs: 30, sm: 40, md: 45, lg: 54, xl: 64 },
                  py: 1,
                  zIndex: 2,
                },
                "& fieldset": {
                  borderRadius: 10,
                  borderWidth: 2,
                  borderColor: "primary.main",
                },
                "&:hover": {
                  "& fieldset": {
                    borderRadius: 10,
                    borderWidth: 2,
                    borderColor: "primary.light",
                  },
                },
              },
            }}
            startAdornment={
              <InputAdornment
                position="start"
                sx={{
                  p: 0.5,
                  maxHeight: "none",
                  bgcolor: "primary.main",
                  borderRadius: "50%",
                }}
              >
                <SearchRoundedIcon
                  sx={{
                    color: "white",
                    fontSize: { xs: 24, sm: 30, md: 32, lg: 36, xl: 40 },
                  }}
                />
              </InputAdornment>
            }
            endAdornment={
              <InputAdornment position="end">
                <IconButton
                  aria-label={listening ? "stop listening" : "search by voice"}
                  onClick={() => setListening((on) => !on)}
                  sx={{
                    p: 0.5,
                    maxHeight: "none",
                  }}
                >
                  {listening ? (
                    <MicWaveIcon
                      sx={{
                        color: "primary.main",
                        fontSize: { xs: 24, sm: 30, md: 32, lg: 36, xl: 40 },
                      }}
                    />
                  ) : (
                    <MicRoundedIcon
                      sx={{
                        color: "primary.main",
                        fontSize: { xs: 24, sm: 30, md: 32, lg: 36, xl: 40 },
                      }}
                    />
                  )}
                </IconButton>
              </InputAdornment>
            }
          />
          <Stack
            sx={{
              width: { xs: "98%", md: "96%" },
              mx: "auto",
              flexDirection: "row",
              flexWrap: "wrap",
              alingItems: "center",
              justifyContent: "start",
              gap: 1,
            }}
          >
            {costumeList.map((title) => (
              <Button
                key={title}
                onClick={() => setWord(title)}
                variant="outlined"
                sx={{
                  borderRadius: 12,
                  bgcolor: "#FDFDFD",
                  borderColor: "primary.main",
                  color: "primary.main",
                  fontSize: { xs: 12, sm: 14, md: 16, lg: 18, xl: 20 },
                  fontWeight: 800,
                }}
              >
                {title}
              </Button>
            ))}
          </Stack>
          <Stack key={query} sx={{ gap: 1 }}>
            {filteredVideos.map((video, index) => (
              <Stack
                key={video._id}
                onClick={() => router.push(`app/watch/${video._id}`)}
                sx={{
                  width: { xs: "98%", md: "96%" },
                  bgcolor: "#FDFDFD",
                  boxShadow: 3,
                  borderRadius: 5,
                  px: 0.6,
                  py: 0.6,
                  mx: "auto",
                  flexDirection: { xs: "column", sm: "row" },
                  direction: "ltr",
                  alignItems: { xs: "stretch", sm: "center" },
                  justifyContent: { xs: "center", sm: "flex-start" },
                  gap: 1.5,
                  overflow: "hidden",
                  cursor: "pointer",
                  animation: `${searchResultIn} 0.35s ease backwards`,
                  animationDelay: `${Math.min(index, 10) * 0.1}s`,
                  transition:
                    "box-shadow 0.2s ease-in-out, transform 0.2s ease-in-out",
                  "&:hover": {
                    transform: "translateY(-3px)",
                    boxShadow: 5,
                  },
                }}
              >
                <Box
                  sx={{
                    width: { xs: "100%", sm: "auto" },
                    height: { xs: "auto", sm: 84 },
                    aspectRatio: "16 / 9",
                    flexShrink: 0,
                    borderRadius: 4,
                    overflow: "hidden",
                  }}
                >
                  <Image
                    src={video.thumbnail}
                    alt={video.title}
                    width={160}
                    height={90}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                    }}
                  />
                </Box>
                <Stack
                  sx={{
                    flex: { xs: "none", sm: 1 },
                    minWidth: 0,
                    width: { xs: "100%", sm: "auto" },
                    maxWidth: "100%",
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: { xs: 13, sm: 16, md: 18, lg: 20, xl: 22 },
                      textAlign: "left",
                      fontWeight: 700,
                      textOverflow: "ellipsis",
                      overflow: "hidden",
                      whiteSpace: "nowrap",
                      maxWidth: "100%",
                    }}
                  >
                    {video.title}
                  </Typography>
                  <Stack
                    sx={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: { xs: "center", sm: "flex-start" },
                      gap: 1.5,
                    }}
                  >
                    {STATS.map((stat) =>
                      stat.kind === "view" ? (
                        <SearchViewStat
                          key={stat.kind}
                          videoId={video._id}
                          stat={stat}
                          count={videoStatCount(video, stat.kind)}
                        />
                      ) : (
                        <SearchReactionStat
                          key={stat.kind}
                          videoId={video._id}
                          stat={stat}
                          count={videoStatCount(video, stat.kind)}
                        />
                      )
                    )}
                  </Stack>
                </Stack>
              </Stack>
            ))}
          </Stack>
        </Stack>
      </Box>
    </Dialog>
  );
};
export default SearchLayout;
