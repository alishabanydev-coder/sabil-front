"use client";

import { useState } from "react";
import {
  Button,
  CircularProgress,
  Divider,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Typography,
  alpha,
} from "@mui/material";
import type { YouTubeAutoSyncMode } from "@/types/admin";
import { AnimatePresence, motion } from "framer-motion";
import { useAdminChannels } from "../../hooks/useAdminChannels";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import ChannelThumbnailPreviewModal from "./component/ChannelThumbnailPreviewModal";
import ChannelVideoModal from "./component/ChannelVideoModal";
import ProjectYouTubeAddOverlay from "./ProjectYouTubeAddOverlay";
import UpdateIcon from "@mui/icons-material/Update";
import AddIcon from "@mui/icons-material/Add";

const YOUTUBE_AUTO_SYNC_OPTIONS: {
  mode: YouTubeAutoSyncMode;
  label: string;
}[] = [
  { mode: "off", label: "Off" },
  { mode: "add", label: "Auto add videos" },
  { mode: "update", label: "Auto update videos" },
  { mode: "both", label: "Auto add / update videos" },
];

const controlBtn = {
  // width: 200,
  zIndex: 200,
  boxShadow: (theme) => `0px 2px 12px 1px ${theme.palette.primary.main}`,
  "&:disabled": {
    backgroundColor: "grey.500",
    color: "white",
  },
};

const Channels = () => {
  const {
    activeThumbnailPreviewUrl,
    commentCount,
    duration,
    description,
    episode,
    episodeAlreadyExists,
    errorMsg,
    handleAddProjectVideosFromYouTube,
    handleClose,
    handleCloseProjectAddOverlay,
    hasFetchedPoster,
    handleDelete,
    handleFetchFromYouTube,
    handleOpen,
    handleSelectProject,
    handleSelectedVideo,
    handleSubmit,
    handleToggleSeason,
    handleSetYouTubeAutoSyncMode,
    handleConnectYouTube,
    handleUpdateProjectVideosFromYouTube,
    isConnectingYouTube,
    isEditing,
    isEditingVideo,
    isFetchingYouTube,
    isProjectYouTubeConnected,
    isPublished,
    isSavingYouTubeAutoSync,
    isStartingProjectAdd,
    isSubmitDisabled,
    isSubmitting,
    isUpdatingProjectVideos,
    likeCount,
    loading,
    open,
    parsedEpisode,
    parsedSeason,
    parsedTags,
    previewThumbnail,
    projectAddOverlayOpen,
    projectAddRun,
    projects,
    season,
    seasons,
    selectedProject,
    selectedSeason,
    selectedVideo,
    setDescription,
    setEpisode,
    setIsPublished,
    setPreviewThumbnail,
    setSeason,
    setTagsInput,
    setThumbnail,
    setTitle,
    setVideoUrl,
    submitErrorMsg,
    tagsInput,
    thumbnail,
    title,
    videoUrl,
    videosBySeason,
    videosErrorMsg,
    videosLoading,
    viewCount,
    youtubeAutoSyncMode,
  } = useAdminChannels();
  const [youtubeAutoSyncAnchor, setYoutubeAutoSyncAnchor] =
    useState<null | HTMLElement>(null);
  const youtubeAutoSyncMenuOpen = Boolean(youtubeAutoSyncAnchor);
  const youtubeAutoSyncLabel =
    YOUTUBE_AUTO_SYNC_OPTIONS.find(
      (option) => option.mode === youtubeAutoSyncMode
    )?.label || "Off";

  return (
    <>
      <Stack sx={{ gap: 2.5, height: "100%" }}>
        <Stack sx={{ gap: 1, width: "100%" }}>
          <Stack direction="row" sx={{ gap: 0.5, alignItems: "center" }}>
            <Typography component="h2" sx={{ fontSize: 22, fontWeight: 700 }}>
              Channels
            </Typography>

            <Stack
              direction="row"
              sx={{
                gap: 2,
                flexWrap: "wrap",
                width: "90%",
                justifyContent: "space-between",
                alignItems: "center",
                border: (theme) => `1px solid ${theme.palette.primary.dark}`,
                borderRadius: 2,
                mx: "auto",
                p: 2,
                overflow: "auto",
                overflowX: "auto",
              }}
            >
              {loading ? (
                <CircularProgress size={28} />
              ) : errorMsg ? (
                <Typography color="error" variant="body2">
                  {errorMsg}
                </Typography>
              ) : projects.length === 0 ? (
                <Typography color="text.secondary" variant="body2">
                  No project access assigned.
                </Typography>
              ) : (
                <Stack
                  direction="row"
                  sx={{
                    width: "100%",
                    gap: 6,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  {projects.map((project) => (
                    <img
                      key={project._id}
                      src={project.thumbnail}
                      alt={project.name}
                      style={{
                        width: "auto",
                        height: "80px",
                        cursor: "pointer",
                        filter:
                          selectedProject === project._id
                            ? "none"
                            : "grayscale(100%)",
                        transition: "all 0.3s ease",
                      }}
                      onClick={() => {
                        handleSelectProject(project._id || project.id || null);
                      }}
                    />
                  ))}
                </Stack>
              )}
            </Stack>
          </Stack>
        </Stack>

        <Stack
          sx={{
            width: "100%",
            height: "100%",
            border: (theme) => `1px solid ${theme.palette.primary.dark}`,
            borderRadius: 2,
            p: 2,
            position: "relative",
          }}
        >
          <Stack
            sx={{
              height: "100%",
              position: "absolute",
              top: -20,
              right: 0,
              width: "100%",
              alignItems: "center",
            }}
          >
            <Stack
              direction="row"
              sx={{
                gap: 1.5,
                flexWrap: "wrap",
                alignItems: "center",
                bgcolor: "background.paper",
                border: (theme) => `2px solid ${theme.palette.primary.main}`,
                borderRadius: 2,
                py: 0.5,
                px: 1,
              }}
            >
              <List
                component="nav"
                aria-label="YouTube auto sync"
                sx={{
                  p: 0,
                  bgcolor: "transparent",
                  border: (theme) =>
                    `1px solid ${alpha(theme.palette.primary.main, 0.4)}`,
                  borderRadius: 2,
                }}
              >
                <ListItemButton
                  id="youtube-auto-sync-button"
                  aria-haspopup="listbox"
                  aria-controls="youtube-auto-sync-menu"
                  aria-expanded={youtubeAutoSyncMenuOpen}
                  disabled={selectedProject === null || isSavingYouTubeAutoSync}
                  onClick={(event) => {
                    setYoutubeAutoSyncAnchor(event.currentTarget);
                  }}
                  sx={{ borderRadius: 1, py: 0.25, px: 1, minHeight: 0 }}
                >
                  <ListItemText
                    primary="YouTube auto sync"
                    secondary={
                      isSavingYouTubeAutoSync
                        ? "Saving..."
                        : youtubeAutoSyncLabel
                    }
                    slotProps={{
                      primary: { variant: "caption", sx: { lineHeight: 1.2 } },
                      secondary: {
                        variant: "body2",
                        sx: {
                          fontWeight: 600,
                          lineHeight: 1.2,
                          color: "primary.main",
                        },
                      },
                    }}
                  />
                  <KeyboardArrowDownIcon color="secondary" />
                </ListItemButton>
              </List>
              <Menu
                id="youtube-auto-sync-menu"
                anchorEl={youtubeAutoSyncAnchor}
                open={youtubeAutoSyncMenuOpen}
                onClose={() => setYoutubeAutoSyncAnchor(null)}
                slotProps={{
                  list: {
                    "aria-labelledby": "youtube-auto-sync-button",
                    role: "listbox",
                  },
                }}
              >
                {YOUTUBE_AUTO_SYNC_OPTIONS.map((option) => (
                  <MenuItem
                    key={option.mode}
                    selected={option.mode === youtubeAutoSyncMode}
                    onClick={() => {
                      setYoutubeAutoSyncAnchor(null);
                      void handleSetYouTubeAutoSyncMode(option.mode);
                    }}
                  >
                    {option.label}
                  </MenuItem>
                ))}
              </Menu>

              <Divider orientation="vertical" flexItem />

              {selectedProject && !isProjectYouTubeConnected ? (
                <Button
                  variant="contained"
                  color="primary"
                  disabled={isConnectingYouTube}
                  onClick={() => void handleConnectYouTube()}
                  startIcon={
                    isConnectingYouTube ? (
                      <CircularProgress size={14} color="inherit" />
                    ) : null
                  }
                  sx={controlBtn}
                >
                  {isConnectingYouTube ? "Connecting..." : "Connect to YouTube"}
                </Button>
              ) : (
                <>
                  <Button
                    variant="contained"
                    color="primary"
                    disabled={
                      selectedProject === null ||
                      isUpdatingProjectVideos ||
                      isStartingProjectAdd ||
                      projectAddRun?.status === "running" ||
                      projectAddRun?.status === "preparing"
                    }
                    onClick={handleUpdateProjectVideosFromYouTube}
                    startIcon={
                      isUpdatingProjectVideos ? (
                        <CircularProgress size={14} color="inherit" />
                      ) : (
                        <UpdateIcon />
                      )
                    }
                    sx={controlBtn}
                  >
                    Update from YouTube
                  </Button>
                  <Button
                    variant="contained"
                    color="primary"
                    disabled={
                      selectedProject === null ||
                      isUpdatingProjectVideos ||
                      isStartingProjectAdd
                    }
                    onClick={handleAddProjectVideosFromYouTube}
                    startIcon={
                      isStartingProjectAdd ? (
                        <CircularProgress size={14} color="inherit" />
                      ) : (
                        <AddIcon />
                      )
                    }
                    sx={controlBtn}
                  >
                    {isStartingProjectAdd
                      ? "Waiting for YouTube"
                      : "Add from YouTube"}
                  </Button>
                </>
              )}

              <Button
                variant="contained"
                color="primary"
                disabled={selectedProject === null}
                onClick={handleOpen}
                startIcon={<AddIcon />}
                sx={controlBtn}
              >
                Add Video
              </Button>
            </Stack>

            {!selectedProject ? (
              <Typography color="text.secondary" variant="body2">
                Select a project to view videos.
              </Typography>
            ) : videosLoading ? (
              <CircularProgress size={28} />
            ) : videosErrorMsg ? (
              <Typography color="error" variant="body2">
                {videosErrorMsg}
              </Typography>
            ) : seasons.length === 0 ? (
              <Typography color="text.secondary" variant="body2">
                No videos uploaded for this project.
              </Typography>
            ) : (
              <Stack
                sx={{ width: "100%", gap: 3, overflow: "auto", pt: 1, pb: 2 }}
              >
                {seasons.map((seasonNumber) => (
                  <Stack
                    key={seasonNumber}
                    sx={{
                      width: "100%",
                      alignItems: "center",
                      gap: 1.5,
                      textAlign: "center",
                    }}
                  >
                    <Divider flexItem sx={{ width: "100%" }}>
                      <Stack
                        component={motion.div}
                        direction="row"
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleToggleSeason(seasonNumber)}
                        sx={{
                          gap: 1,
                          alignItems: "center",
                          px: 2,
                          py: 0.75,
                          borderRadius: 999,
                          cursor: "pointer",
                        }}
                      >
                        <Typography
                          color={
                            selectedSeason !== seasonNumber
                              ? "common.white"
                              : "error"
                          }
                          variant="body2"
                          sx={{ fontWeight: 700 }}
                        >
                          Season {seasonNumber}
                        </Typography>

                        <IconButton size="small">
                          <motion.span
                            animate={{
                              rotate: selectedSeason === seasonNumber ? 180 : 0,
                            }}
                            transition={{ duration: 0.2 }}
                            style={{ display: "flex" }}
                          >
                            {selectedSeason === seasonNumber ? (
                              <KeyboardArrowUpIcon />
                            ) : (
                              <KeyboardArrowDownIcon />
                            )}
                          </motion.span>
                        </IconButton>
                      </Stack>
                    </Divider>
                    <AnimatePresence initial={false}>
                      {selectedSeason === seasonNumber && (
                        <Stack
                          component={motion.div}
                          key={`season-${seasonNumber}-videos`}
                          direction="row"
                          initial={{ height: 0, opacity: 0, y: -10 }}
                          animate={{ height: "auto", opacity: 1, y: 0 }}
                          exit={{ height: 0, opacity: 0, y: -10 }}
                          transition={{ duration: 0.28, ease: "easeOut" }}
                          sx={{
                            position: "relative",
                            gap: 2,
                            flexWrap: "wrap",
                            justifyContent: "center",
                            overflow: "visible",
                            py: 1,
                          }}
                        >
                          {videosBySeason[seasonNumber].map((video, index) => (
                            <Stack
                              component={motion.div}
                              onClick={() => {
                                handleSelectedVideo(video);
                              }}
                              key={video._id || video.id}
                              initial={{ opacity: 0, y: 16, scale: 0.94 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              transition={{
                                delay: index * 0.04,
                                duration: 0.08,
                              }}
                              whileHover={{ y: -4, scale: 1.01 }}
                              sx={{
                                position: "relative",
                                width: 180,
                                gap: 1,
                                alignItems: "center",
                                textAlign: "center",
                                p: 1,
                                cursor: "pointer",
                                borderRadius: 2,
                                filter:
                                  video.isPublished === false
                                    ? "grayscale(100%)"
                                    : "none",
                                transition: "all 0.3s ease",
                                backgroundColor: "background.paper",
                                boxShadow: "0 10px 28px rgba(0,0,0,0.12)",
                                opacity: video.isPublished === false ? 0.55 : 1,
                              }}
                            >
                              <Stack
                                direction="row"
                                sx={{
                                  gap: 1,
                                  alignItems: "center",
                                  width: "100%",
                                  overflow: "hidden",
                                  aspectRatio: "16 / 9",
                                }}
                              >
                                <img
                                  src={video.thumbnail}
                                  alt={video.title}
                                  style={{
                                    width: "100%",
                                    height: "100%",
                                    filter:
                                      video.isPublished === false
                                        ? "blur(1px)"
                                        : "none",
                                    objectFit: "contain",
                                    borderRadius: "8px",
                                  }}
                                />
                              </Stack>
                              <Typography variant="body2">
                                {`${video.episode
                                  .toString()
                                  .padStart(2, "0")} - ${video.title}`}
                              </Typography>
                              {video.isPublished === false ? (
                                <Stack
                                  sx={{
                                    position: "absolute",
                                    bottom: 0,
                                    left: 0,
                                    width: "100%",
                                    height: "100%",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    textAlign: "center",
                                  }}
                                >
                                  <Typography
                                    variant="caption"
                                    sx={{
                                      color: "text.secondary",
                                      fontWeight: 700,
                                    }}
                                  >
                                    Hidden from public
                                  </Typography>
                                </Stack>
                              ) : null}
                            </Stack>
                          ))}
                        </Stack>
                      )}
                    </AnimatePresence>
                  </Stack>
                ))}
              </Stack>
            )}
          </Stack>
          {projectAddOverlayOpen && projectAddRun ? (
            <ProjectYouTubeAddOverlay
              run={projectAddRun}
              onClose={handleCloseProjectAddOverlay}
            />
          ) : null}
        </Stack>
      </Stack>

      <ChannelVideoModal
        activeThumbnailPreviewUrl={activeThumbnailPreviewUrl}
        commentCount={commentCount}
        description={description}
        duration={duration}
        episode={episode}
        episodeAlreadyExists={episodeAlreadyExists}
        handleClose={handleClose}
        hasFetchedPoster={hasFetchedPoster}
        handleDelete={handleDelete}
        handleFetchFromYouTube={handleFetchFromYouTube}
        handleSubmit={handleSubmit}
        isEditing={isEditing}
        isEditingVideo={isEditingVideo}
        isFetchingYouTube={isFetchingYouTube}
        isPublished={isPublished}
        isSubmitDisabled={isSubmitDisabled}
        isSubmitting={isSubmitting}
        likeCount={likeCount}
        open={open}
        parsedEpisode={parsedEpisode}
        parsedSeason={parsedSeason}
        parsedTags={parsedTags}
        season={season}
        selectedVideo={selectedVideo}
        setDescription={setDescription}
        setEpisode={setEpisode}
        setIsPublished={setIsPublished}
        setPreviewThumbnail={setPreviewThumbnail}
        setSeason={setSeason}
        setTagsInput={setTagsInput}
        setThumbnail={setThumbnail}
        setTitle={setTitle}
        setVideoUrl={setVideoUrl}
        submitErrorMsg={submitErrorMsg}
        tagsInput={tagsInput}
        thumbnail={thumbnail}
        title={title}
        videoUrl={videoUrl}
        viewCount={viewCount}
      />

      <ChannelThumbnailPreviewModal
        activeThumbnailPreviewUrl={activeThumbnailPreviewUrl}
        open={previewThumbnail}
        onClose={() => setPreviewThumbnail(false)}
      />
    </>
  );
};

export default Channels;
