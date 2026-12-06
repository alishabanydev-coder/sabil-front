import {
  alpha,
  Box,
  Dialog,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import Image from "next/image";
import HeartIcon from "@mui/icons-material/Favorite";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import HistoryIcon from "@mui/icons-material/History";
import { SyntheticEvent, useMemo, useState, useSyncExternalStore } from "react";
import AppCataloguePageCard from "../appCatalogue/component/AppCataloguePageCard";
import AppCatalogueCapacitorCard from "../appCatalogue/component/AppCatalogueCapacitorCard";
import type { NavigationButtonData, VideoData } from "../navbarTypes";
import {
  getReactionsSnapshot,
  listReactionIds,
  subscribeReactions,
} from "@/lib/reactions/reactionStore";
import {
  getAllProgress,
  getPlaylistSnapshot,
  subscribePlaylist,
} from "@/lib/reactions/playlistStore";

const INDICATOR_MS = 360;
const INDICATOR_EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const CARD_WIDTH = 350;

type ToolbarTab = "favorites" | "save" | "history";

const EMPTY_LABEL: Record<ToolbarTab, string> = {
  favorites: "No favorites yet",
  save: "Nothing saved yet",
  history: "No watch history yet",
};

function channelKey(item: NavigationButtonData) {
  return item.projectId || item.id;
}

function videosForTab(tab: ToolbarTab, videos: VideoData[]) {
  const byId = new Map(videos.map((video) => [video._id, video]));

  if (tab === "history") {
    return Object.entries(getAllProgress())
      .sort((left, right) => right[1].updatedAt - left[1].updatedAt)
      .flatMap(([id]) => {
        const video = byId.get(id);
        return video ? [video] : [];
      });
  }

  const ids = listReactionIds(tab === "favorites" ? "like" : "save");
  return [...ids].reverse().flatMap((id) => {
    const video = byId.get(id);
    return video ? [video] : [];
  });
}

const ToolbarOverlay = ({
  open,
  onClose,
  videos,
  navigationButtons,
  isNative,
}: {
  open: boolean;
  onClose: () => void;
  videos: VideoData[];
  navigationButtons: NavigationButtonData[];
  isNative: boolean;
}) => {
  const [selectedTab, setSelectedTab] = useState<ToolbarTab>("favorites");
  const [selectedChannel, setSelectedChannel] = useState<string | null>(null);
  const reactionVersion = useSyncExternalStore(
    subscribeReactions,
    getReactionsSnapshot,
    () => 0
  );
  const playlistVersion = useSyncExternalStore(
    subscribePlaylist,
    getPlaylistSnapshot,
    () => 0
  );
  const channelFilters = navigationButtons.filter(
    (item) => item.type === "project" && item.projectId
  );
  const visibleVideos = useMemo(() => {
    const tabVideos = videosForTab(selectedTab, videos);
    if (!selectedChannel) {
      return tabVideos;
    }
    return tabVideos.filter((video) => video.projectId === selectedChannel);
  }, [playlistVersion, reactionVersion, selectedChannel, selectedTab, videos]);

  const handleTabChange = (_event: SyntheticEvent, tab: ToolbarTab) => {
    setSelectedTab(tab);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen
      sx={{
        "& .MuiDialog-paper": {
          direction: "ltr",
          width: "100%",
          height: "100%",
          maxWidth: "100%",
          margin: 0,
          backgroundColor: "#fff",
          backgroundImage: "url(/toolbar-background.png)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          overflow: "hidden",
          pl: { xs: 2, md: 4 },
          pt: 2,
        },
      }}
    >
      <Stack
        sx={{
          width: "100%",
          flex: 1,
          minHeight: 0,
          overflow: "hidden",
          flexDirection: "row",
          direction: "ltr",
          gap: 1,
        }}
      >
        <Stack
          sx={{
            py: { xs: 1, md: 3 },
            gap: 4,
            alignItems: "center",
            "& img": {
              width: { xs: 84, sm: 94, md: 132, lg: 145, xl: 156 },
              height: { xs: 84, sm: 94, md: 132, lg: 145, xl: 156 },
            },
            "& button": {
              display: "flex",
              justifyContent: "start",
              opacity: 1,
              py: 3,
              bgcolor: "#fff",
              color: "primary.main",
              fontSize: { xs: 16, sm: 20, md: 25, lg: 30, xl: 36 },
              fontWeight: 900,
              textTransform: "capitalize",
              transition: "color 500ms ease",
              boxShadow: "0 0 12px 0px rgba(0, 0, 0, 0.2)",
              "&.Mui-selected": {
                opacity: 1,
                backgroundColor: "transparent",
                color: "#fff",
                boxShadow: "none",
                transition: "color 500ms ease",
              },
              "& svg": {
                fontSize: { xs: 20, sm: 26, md: 32, lg: 40, xl: 48 },
              },
            },
          }}
        >
          <Image
            src={"/icon-512.webp"}
            alt="app-logo"
            width={100}
            height={100}
          />
          <Tabs
            orientation="vertical"
            value={selectedTab}
            onChange={handleTabChange}
            textColor="inherit"
            sx={{
              backgroundColor: "rgba(255, 255, 255, 0.5)",
              py: 2,
              px: 1,
              borderRadius: 3,
              border: "2px solid rgba(255, 255, 255, 0.6)",
              boxShadow: 3,
              minHeight: "auto",
              "&& .MuiTabs-indicator": {
                left: 0,
                right: "auto",
                width: "100%",
                zIndex: 0,
                pointerEvents: "none",
                backgroundColor: "primary.main",
                borderRadius: 4,
                transformOrigin: "center",
                transform: "scale(1)",
                transition: `top ${INDICATOR_MS}ms ${INDICATOR_EASE}, height ${INDICATOR_MS}ms ${INDICATOR_EASE}, transform 100ms ease 220ms`,
              },
              "&& .MuiTabs-scroller:active .MuiTabs-indicator": {
                transform: "scale(0.9)",
                transition: `top ${INDICATOR_MS}ms ${INDICATOR_EASE}, height ${INDICATOR_MS}ms ${INDICATOR_EASE}, transform 60ms ease`,
              },
              "&& .MuiTabs-scroller": {},
              "& .MuiTabs-list": {
                position: "relative",
                zIndex: 1,
                gap: 3,
                px: 1,
                py: 1,
                alignItems: "start",
              },
              "& .MuiTab-root": {
                width: "100%",
                borderRadius: 4,
                justifyContent: "start",
              },
            }}
          >
            <Tab
              disableRipple={true}
              icon={<HeartIcon />}
              iconPosition="start"
              label="Favorites"
              value="favorites"
            />
            <Tab
              disableRipple={true}
              icon={<BookmarkIcon />}
              iconPosition="start"
              label="Save"
              value="save"
            />
            <Tab
              disableRipple={true}
              icon={<HistoryIcon />}
              iconPosition="start"
              label="History"
              value="history"
            />
          </Tabs>
        </Stack>

        <Stack
          sx={{
            flex: 1,
            minWidth: 0,
            minHeight: 0,
            height: "100%",
            gap: 0.3,
            pt: { xs: 1, sm: 1, md: 4, lg: 5 },
          }}
        >
          <Stack
            direction="row"
            sx={{
              width: "100%",
              flexShrink: 0,
              flexWrap: "wrap",
              alignItems: "center",
              alignContent: "flex-start",
              gap: 1.5,
              pl: 3,
              pr: 2,
              py: 1,
            }}
          >
            {channelFilters.map((item) => {
              const id = channelKey(item);
              const isSelected = selectedChannel === id;
              const selectChannel = () => {
                setSelectedChannel((current) => (current === id ? null : id));
              };

              return (
                <Stack
                  key={item.id}
                  role="switch"
                  aria-checked={isSelected}
                  tabIndex={0}
                  aria-label={`filter ${item.title}`}
                  onClick={selectChannel}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      selectChannel();
                    }
                  }}
                  sx={{
                    flexDirection: "row",
                    flexShrink: 0,
                    px: 1,
                    py: 0.4,
                    gap: 0.8,
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    borderRadius: 4,
                    boxShadow: isSelected ? 5 : 2,
                    flexWrap: "nowrap",
                    bgcolor: (theme) =>
                      isSelected
                        ? alpha(theme.palette.primary.main, 0.9)
                        : alpha(theme.palette.background.paper, 1),
                    border: "2px solid",
                    borderColor: isSelected ? "#6FDBF4" : "#fff",
                    transition: "opacity 180ms ease, box-shadow 180ms ease",
                    "& span": {
                      fontSize: { xs: 12, sm: 13, md: 15, lg: 16, xl: 18 },
                      fontWeight: 900,
                      color: isSelected ? "#fff" : "primary.main",
                    },
                    "& img": {
                      width: { xs: 35, sm: 40, md: 48, lg: 58, xl: 64 },
                      height: { xs: 28, sm: 30, md: 36, lg: 48, xl: 54 },
                      objectFit: "contain",
                    },
                  }}
                >
                  <Image
                    src={item.image}
                    alt={item.title}
                    width={96}
                    height={84}
                  />

                  <Typography
                    component="span"
                    variant="body1"
                    color="primary.main"
                  >
                    {item.title}
                  </Typography>
                </Stack>
              );
            })}
          </Stack>
          <Stack
            sx={{
              flex: 1,
              minWidth: 0,
              minHeight: 0,
              overflowY: "auto",
              overflowX: "hidden",
              WebkitOverflowScrolling: "touch",
              flexDirection: "row",
              flexWrap: "wrap",
              alignContent: "flex-start",
              alignItems: "flex-start",
              gap: 3,
              pl: 3,
              scrollbarWidth: "thin",
              borderTop: "1px solid",
              borderColor: "primary.main",
              boxShadow: (theme) =>
                `inset -8px 15px 14px -8px ${alpha(
                  theme.palette.primary.main,
                  0.55
                )}`,
              pt: 1.5,
              scrollbarColor: (theme) =>
                `${theme.palette.primary.main} transparent`,
              "&::-webkit-scrollbar": {
                width: 8,
              },
              "&::-webkit-scrollbar-button": {
                display: "unset !important",
                width: "unset !important",
                height: "unset !important",
                background: "transparent !important",
              },
              "&::-webkit-scrollbar-track": {
                backgroundColor: "transparent",
              },
              "&::-webkit-scrollbar-thumb": {
                backgroundColor: "primary.main",
                borderRadius: 8,
              },
            }}
          >
            {visibleVideos.length === 0 ? (
              <Typography
                sx={{ color: "primary.main", fontWeight: 700, pt: 2 }}
              >
                {EMPTY_LABEL[selectedTab]}
              </Typography>
            ) : (
              visibleVideos.map((video) => (
                <Box key={video._id} sx={{ width: CARD_WIDTH, flexShrink: 0 }}>
                  {isNative ? (
                    <AppCatalogueCapacitorCard video={video} isNative />
                  ) : (
                    <AppCataloguePageCard video={video} />
                  )}
                </Box>
              ))
            )}
          </Stack>
        </Stack>
      </Stack>
    </Dialog>
  );
};

export default ToolbarOverlay;
