import {
  alpha,
  Box,
  Dialog,
  Fade,
  IconButton,
  Stack,
  Tab,
  Tabs,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import Image from "next/image";
import ArrowBack from "@mui/icons-material/ArrowBack";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import HistoryIcon from "@mui/icons-material/History";
import { motion } from "framer-motion";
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
const CARD_WIDTH = { xs: 290, md: 350 };

const CARD_EASE = [0.2, 0.8, 0.2, 1] as const;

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
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down("sm"));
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
      slots={{ transition: Fade }}
      slotProps={{
        transition: { timeout: 500 },
      }}
      sx={{
        "& .MuiDialog-paper": {
          background: "transparent",
          direction: "ltr",
          width: "100%",
          height: "100%",
          maxWidth: "100%",
          margin: 0,
          backgroundColor: "#fff",
          backgroundImage:
            "linear-gradient(to top, rgba(160, 81, 216, 0.8) 0%, rgba(233, 157, 180, 0.1) 80%)",
          position: "relative",
          overflow: "hidden",
          pl: { xs: 0, md: 4 },
          pt: isNative ? 1 : { xs: 1, sm: 2 },
        },
      }}
    >
      <Stack
        sx={{
          width: "100%",
          flex: 1,
          minHeight: 0,
          overflow: "hidden",
          flexDirection: { xs: "column", sm: "row" },
          direction: "ltr",
          gap: { xs: 0, md: 1 },
        }}
      >
        <Stack
          sx={{
            width: { xs: "100%", sm: "auto" },
            flexShrink: 0,
            py: { xs: 1, md: 3 },
            px: { xs: 2, md: 0 },
            gap: { xs: isNative ? 2.5 : 1.5, md: 4 },
            alignItems: "center",
            flexDirection: { xs: "row", sm: "column" },
            "& img": {
              width: { xs: 65, sm: 84, md: 125, lg: 140, xl: 150 },
              height: { xs: 65, sm: 84, md: 125, lg: 140, xl: 150 },
            },
            "& button:not(.toolbar-back)": {
              display: "flex",
              justifyContent: { xs: "center", md: "start" },
              opacity: 1,
              py: { xs: 0, sm: 0, md: 3 },
              px: { xs: 0, sm: 1.5 },
              width: {
                xs: isNative ? 36 : 40,
                sm: isNative ? 54 : 58,
                md: "100%",
              },
              height: {
                xs: isNative ? 36 : 40,
                sm: isNative ? 54 : 58,
                md: "auto",
              },
              bgcolor: "#fff",
              color: "primary.main",
              fontSize: { xs: 0, sm: 0, md: 25, lg: 30, xl: 36 },
              minWidth: {
                xs: isNative ? 36 : 40,
                sm: isNative ? 54 : 58,
                md: 0,
              },
              minHeight: {
                xs: isNative ? 34 : 40,
                sm: isNative ? 54 : 58,
                md: 0,
              },
              fontWeight: 900,
              borderRadius: { xs: "50%", md: 4 },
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
                fontSize: {
                  xs: isNative ? 14 : 16,
                  sm: isNative ? 30 : 26,
                  md: 32,
                  lg: 40,
                  xl: 48,
                },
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
            orientation={isXs ? "horizontal" : "vertical"}
            value={selectedTab}
            onChange={handleTabChange}
            textColor="inherit"
            sx={{
              flex: { xs: 1, sm: "none" },
              width: { xs: "auto", sm: "fit-content", md: "100%" },
              minWidth: 0,
              backgroundColor: "rgba(255, 255, 255, 0.5)",
              py: { xs: 0, sm: isNative ? 1 : 2 },
              px: { xs: isNative ? 0.4 : 0.5, sm: isNative ? 0.5 : 1 },
              borderRadius: 3,
              border: "2px solid rgba(255, 255, 255, 0.6)",
              boxShadow: 3,
              minHeight: "auto",
              "&& .MuiTabs-indicator": {
                right: "auto",
                left: { sm: "50%", md: 0 },
                width: { sm: isNative ? 54 : 58, md: "100%" },
                top: { xs: isNative ? 2 : 4, sm: "auto" },
                bottom: { xs: "auto", sm: "auto" },
                height: {
                  xs: isNative ? "calc(100% - 8px)" : "calc(100% - 8px)",
                  sm: "auto",
                },
                zIndex: 0,
                pointerEvents: "none",
                backgroundColor: "primary.main",
                borderRadius: { xs: "50%", sm: "50%", md: 4 },
                transformOrigin: "center",
                transform: {
                  xs: "scale(1)",
                  sm: "translateX(-50%) scale(1)",
                  md: "scale(1)",
                },
                transition: `top ${INDICATOR_MS}ms ${INDICATOR_EASE}, height ${INDICATOR_MS}ms ${INDICATOR_EASE}, left ${INDICATOR_MS}ms ${INDICATOR_EASE}, width ${INDICATOR_MS}ms ${INDICATOR_EASE}, transform 100ms ease 220ms`,
              },
              "&& .MuiTabs-scroller:active .MuiTabs-indicator": {
                transform: {
                  xs: "scale(0.9)",
                  sm: "translateX(-50%) scale(0.9)",
                  md: "scale(0.9)",
                },
                transition: `top ${INDICATOR_MS}ms ${INDICATOR_EASE}, height ${INDICATOR_MS}ms ${INDICATOR_EASE}, left ${INDICATOR_MS}ms ${INDICATOR_EASE}, width ${INDICATOR_MS}ms ${INDICATOR_EASE}, transform 60ms ease`,
              },
              "&& .MuiTabs-scroller": {},
              "& .MuiTabs-list": {
                position: "relative",
                zIndex: 1,
                gap: { xs: 1, sm: isNative ? 1 : 3 },
                px: { xs: isNative ? 0.25 : 0.5, md: isNative ? 0.5 : 1 },
                py: { xs: isNative ? 0.25 : 0.5, sm: isNative ? 0.5 : 1 },
                alignItems: { xs: "center", sm: "center", md: "start" },
                justifyContent: {
                  xs: "center",
                  sm: "center",
                  md: "flex-start",
                },
              },
              "& .MuiTab-root": {
                width: {
                  xs: isNative ? 34 : 40,
                  sm: isNative ? 50 : 58,
                  md: "100%",
                },
                height: {
                  xs: isNative ? 34 : 40,
                  sm: isNative ? 50 : 58,
                  md: "auto",
                },
                minWidth: {
                  xs: isNative ? 34 : 40,
                  sm: isNative ? 50 : 58,
                  md: 90,
                },
                minHeight: {
                  xs: isNative ? 34 : 40,
                  sm: isNative ? 52 : 58,
                  md: "auto",
                },
                maxWidth: {
                  xs: isNative ? 34 : 40,
                  sm: isNative ? 52 : 58,
                  md: "none",
                },
                p: { xs: 0, sm: 0, md: isNative ? "8px 12px" : "12px 16px" },
                justifyContent: { xs: "center", sm: "center", md: "start" },
                position: "relative",
              },
              "& .MuiTab-icon": {
                mr: { xs: 0, sm: 0, md: 1 },
                "@media (max-width:599.95px)": {
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  transform: "translate(-50%, -50%)",
                  margin: "0 !important",
                },
                ...(isNative
                  ? {
                      position: { sm: "absolute", md: "relative" },
                      left: { sm: "50%", md: "auto" },
                      top: { sm: "50%", md: "auto" },
                      transform: {
                        sm: "translate(-50%, -50%)",
                        md: "none",
                      },
                      marginTop: { sm: "0px !important", md: 0 },
                      marginBottom: { sm: "0px !important", md: 0 },
                      marginLeft: { sm: "0px !important", md: 0 },
                      marginRight: { sm: "0px !important", md: "8px" },
                    }
                  : {}),
              },
            }}
          >
            <Tab
              disableRipple={true}
              icon={<FavoriteRoundedIcon />}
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
          <IconButton
            className="toolbar-back"
            aria-label="back"
            onClick={onClose}
            sx={{
              position: { xs: "static", sm: "absolute" },
              top: { sm: 16, md: 20 },
              right: { sm: 16, md: 24 },
              zIndex: 2,
              ml: { xs: "auto", sm: 0 },
              flexShrink: 0,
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
                fontSize: { xs: 22, sm: 32, md: 36, lg: 45 },
              }}
            />
          </IconButton>
        </Stack>

        <Stack
          sx={{
            flex: 1,
            width: { xs: "100%", sm: "auto" },
            minWidth: 0,
            minHeight: 0,
            height: { xs: "auto", sm: "100%" },
            gap: 0.3,
            pt: { xs: 0, sm: isNative ? 1 : 5, md: 4, lg: 5 },
          }}
        >
          <Stack
            direction="row"
            sx={{
              width: "100%",
              flexShrink: 0,
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: { xs: "center", sm: "flex-start" },
              gap: { xs: 0.8, sm: 1, md: 1.5 },
              pl: { xs: 2, sm: isNative ? 1.5 : 3 },
              pr: 2,
              py: { xs: 0.5, sm: 1 },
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
                    px: {
                      xs: isNative ? (isSelected ? 0.8 : 0.5) : 0.3,
                      md: 1,
                    },
                    py: { xs: 0.1, md: 0.4 },
                    gap: { xs: 0.3, sm: 0.5, md: 0.8 },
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
                      display: { xs: "none", md: "block" },
                      fontSize: { xs: 12, sm: 13, md: 15, lg: 16, xl: 18 },
                      fontWeight: 900,
                      color: isSelected ? "#fff" : "primary.main",
                    },
                    "& img": {
                      width: { xs: 45, sm: 64, md: 48, lg: 58, xl: 64 },
                      height: { xs: 42, sm: 58, md: 36, lg: 48, xl: 54 },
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
              justifyContent: isNative ? "start" : "center",
              gap: { xs: 0.5, sm: 1.8, md: 3 },
              px: 3,
              scrollbarWidth: "thin",
              // borderTop: "1px solid",
              // borderColor: "primary.main",
              // boxShadow: (theme) =>
              //   `inset -8px 15px 14px -8px ${alpha(
              //     theme.palette.primary.main,
              //     0.55
              //   )}`,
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
              visibleVideos.map((video, index) => (
                <Box
                  key={video._id}
                  sx={{ width: isNative ? 290 : CARD_WIDTH, flexShrink: 0 }}
                >
                  <motion.div
                    key={`${selectedTab}-${selectedChannel ?? "all"}-${video._id}`}
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.38,
                      delay: Math.min(index, 16) * 0.05,
                      ease: CARD_EASE,
                    }}
                  >
                    {isNative ? (
                      <AppCatalogueCapacitorCard video={video} isNative />
                    ) : (
                      <AppCataloguePageCard video={video} />
                    )}
                  </motion.div>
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
