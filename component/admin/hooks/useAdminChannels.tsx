import type {
  AdminChannelProjectRecord,
  AdminChannelVideoRecord,
} from "@/types/admin";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ProjectYouTubeAddRun } from "../components/channel/ProjectYouTubeAddOverlay";
import {
  createChannelVideo,
  deleteChannelVideo,
  fetchChannelProjects,
  fetchChannelVideos,
  fetchProjectYouTubeAddRun,
  fetchYouTubeVideoDetails,
  startProjectYouTubeAdd,
  updateChannelVideo,
  updateProjectVideosFromYouTube,
} from "../services/projectsApi";
import {
  notifyAdmin,
  notifyAdminError,
  notifyAdminSuccess,
} from "../snackbar/notifyAdmin";

function normalizeTagList(input: string[] | string | undefined): string[] {
  if (Array.isArray(input)) {
    return Array.from(
      new Set(input.map((t) => String(t).trim()).filter(Boolean))
    );
  }

  if (typeof input === "string") {
    return Array.from(
      new Set(
        input
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      )
    );
  }

  return [];
}

export const useAdminChannels = () => {
  const [projects, setProjects] = useState<AdminChannelProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [viewCount, setViewCount] = useState(0);
  const [likeCount, setLikeCount] = useState(0);
  const [commentCount, setCommentCount] = useState(0);
  const [duration, setDuration] = useState(0);
  const [youtubeVideoId, setYoutubeVideoId] = useState("");
  const [youtubeChannelId, setYoutubeChannelId] = useState("");
  const [isFetchingYouTube, setIsFetchingYouTube] = useState(false);
  const [isUpdatingProjectVideos, setIsUpdatingProjectVideos] = useState(false);
  const [isStartingProjectAdd, setIsStartingProjectAdd] = useState(false);
  const [projectAddRun, setProjectAddRun] = useState<ProjectYouTubeAddRun | null>(null);
  const [projectAddOverlayOpen, setProjectAddOverlayOpen] = useState(false);
  const projectAddFinishNote = useRef("");
  const selectedProjectRef = useRef(selectedProject);
  selectedProjectRef.current = selectedProject;
  const [isEditing, setIsEditing] = useState(false);
  const [season, setSeason] = useState("");
  const [episode, setEpisode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitErrorMsg, setSubmitErrorMsg] = useState("");
  const [videos, setVideos] = useState<AdminChannelVideoRecord[]>([]);
  const [videosLoading, setVideosLoading] = useState(false);
  const [videosErrorMsg, setVideosErrorMsg] = useState("");
  const [selectedSeason, setSelectedSeason] = useState<number | null>(1);
  const [selectedVideo, setSelectedVideo] =
    useState<AdminChannelVideoRecord | null>(null);
  const [isEditingVideo, setIsEditingVideo] = useState(false);
  const [previewThumbnail, setPreviewThumbnail] = useState(false);
  const [thumbnailPreviewUrl, setThumbnailPreviewUrl] = useState("");
  const [fetchedPosterPath, setFetchedPosterPath] = useState("");
  const [fetchedPosterUrl, setFetchedPosterUrl] = useState("");
  const [fetchedPosterSourceUrl, setFetchedPosterSourceUrl] = useState("");
  const [isPublished, setIsPublished] = useState(true);

  const parsedTags = useMemo(() => normalizeTagList(tagsInput), [tagsInput]);

  const videosBySeason = useMemo(
    () =>
      videos.reduce<Record<number, AdminChannelVideoRecord[]>>((groups, video) => {
        const seasonNumber = video.season || 1;

        return {
          ...groups,
          [seasonNumber]: [...(groups[seasonNumber] || []), video],
        };
      }, {}),
    [videos]
  );

  const seasons = useMemo(
    () =>
      Object.keys(videosBySeason)
        .map(Number)
        .sort((a, b) => a - b),
    [videosBySeason]
  );

  const parsedSeason = Number(season);
  const parsedEpisode = Number(episode);

  const episodeAlreadyExists = useMemo(
    () =>
      videos.some(
        (video) =>
          video.season === parsedSeason &&
          video.episode === parsedEpisode &&
          video._id !== selectedVideo?._id &&
          Number.isInteger(parsedSeason) &&
          Number.isInteger(parsedEpisode)
      ),
    [parsedEpisode, parsedSeason, selectedVideo?._id, videos]
  );

  const matchedFetchedPosterPath =
    fetchedPosterPath && fetchedPosterSourceUrl === videoUrl.trim()
      ? fetchedPosterPath
      : "";
  const matchedFetchedPosterUrl = matchedFetchedPosterPath
    ? fetchedPosterUrl
    : "";

  const activeThumbnailPreviewUrl =
    thumbnailPreviewUrl ||
    matchedFetchedPosterUrl ||
    selectedVideo?.thumbnail ||
    "";

  const isSubmitDisabled = useMemo(
    () =>
      isSubmitting ||
      !title.trim() ||
      !videoUrl.trim() ||
      (!thumbnail && !matchedFetchedPosterPath && !selectedVideo?.thumbnail) ||
      !description.trim() ||
      !season ||
      !episode ||
      episodeAlreadyExists,
    [
      description,
      episode,
      episodeAlreadyExists,
      isSubmitting,
      matchedFetchedPosterPath,
      season,
      selectedVideo?.thumbnail,
      thumbnail,
      title,
      videoUrl,
    ]
  );

  const resetForm = useCallback(() => {
    setTitle("");
    setVideoUrl("");
    setThumbnail(null);
    setDescription("");
    setTagsInput("");
    setViewCount(0);
    setLikeCount(0);
    setCommentCount(0);
    setDuration(0);
    setYoutubeVideoId("");
    setYoutubeChannelId("");
    setSeason("");
    setEpisode("");
    setSubmitErrorMsg("");
    setIsEditing(false);
    setPreviewThumbnail(false);
    setFetchedPosterPath("");
    setFetchedPosterUrl("");
    setFetchedPosterSourceUrl("");
    setSelectedVideo(null);
    setIsEditingVideo(false);
    setIsPublished(true);
  }, []);

  const handleSelectedVideo = useCallback((video: AdminChannelVideoRecord) => {
    setSelectedVideo(video);
    setIsEditing(true);
    setIsEditingVideo(true);
    setOpen(true);
    setTitle(video.title);
    setVideoUrl(video.url);
    setThumbnail(null);
    setFetchedPosterPath("");
    setFetchedPosterUrl("");
    setFetchedPosterSourceUrl("");
    setDescription(video.description);
    setTagsInput(Array.isArray(video.tags) ? video.tags.join(", ") : "");
    setViewCount(Number(video.viewCount) || 0);
    setLikeCount(Number(video.likeCount) || 0);
    setCommentCount(Number(video.commentCount) || 0);
    setDuration(Number(video.duration) || 0);
    setYoutubeVideoId(video.youtubeVideoId || "");
    setYoutubeChannelId(video.youtubeChannelId || "");
    setSeason(video.season.toString());
    setEpisode(video.episode.toString());
    setIsPublished(video.isPublished !== false);
    setPreviewThumbnail(false);
  }, []);

  const handleOpen = useCallback(() => {
    setOpen(true);
    resetForm();
  }, [resetForm]);

  const handleClose = useCallback(() => {
    setOpen(false);
    resetForm();
  }, [resetForm]);

  const handleFetchFromYouTube = useCallback(async () => {
    if (!videoUrl.trim()) {
      notifyAdminError("Please enter a YouTube video URL first.");
      return;
    }

    setIsFetchingYouTube(true);

    try {
      const sourceUrl = videoUrl.trim();
      const result = await fetchYouTubeVideoDetails(sourceUrl, {
        previousPoster: fetchedPosterPath,
      });
      if (!result.ok || !result.videoDetails) {
        notifyAdminError(
          result.message || "Failed to fetch video details from YouTube."
        );
        return;
      }

      const details = result.videoDetails;
      if (details.title) {
        setTitle(details.title.slice(0, 180));
      }
      if (details.description) {
        setDescription(details.description);
      }
      if (Array.isArray(details.tags)) {
        setTagsInput(details.tags.join(", "));
      }
      setViewCount(Number(details.viewCount) || 0);
      setLikeCount(Number(details.likeCount) || 0);
      setCommentCount(Number(details.commentCount) || 0);
      setDuration(Number(details.duration) || 0);
      setYoutubeVideoId(details.youtubeVideoId || "");
      setYoutubeChannelId(details.youtubeChannelId || "");
      if (details.thumbnailPath) {
        setThumbnail(null);
        setFetchedPosterPath(details.thumbnailPath);
        setFetchedPosterUrl(details.thumbnail || "");
        setFetchedPosterSourceUrl(sourceUrl);
      }

      const tagCount = Array.isArray(details.tags) ? details.tags.length : 0;
      const ownerNote = `Fetched from "${details.youtubeChannelTitle}" (${tagCount} tag(s)).`;
      const posterNote = details.thumbnailPath
        ? " Poster saved as WebP."
        : details.posterError
          ? ` Poster was not saved (${details.posterError}).`
          : "";
      notifyAdminSuccess(`${ownerNote}${posterNote}`);
    } catch (error) {
      notifyAdminError(
        error instanceof Error
          ? error.message
          : "Failed to fetch video details from YouTube."
      );
    } finally {
      setIsFetchingYouTube(false);
    }
  }, [fetchedPosterPath, videoUrl]);

  const handleUpdateProjectVideosFromYouTube = useCallback(async () => {
    if (!selectedProject) {
      notifyAdminError("Please select a project first.");
      return;
    }

    setIsUpdatingProjectVideos(true);

    try {
      const result = await updateProjectVideosFromYouTube(selectedProject);
      if (!result.ok) {
        notifyAdminError(result.message || "Failed to update videos from YouTube.");
        return;
      }

      if (Array.isArray(result.videos)) {
        setVideos(result.videos);
      }
      notifyAdminSuccess(result.message || "Updated videos from YouTube.");
    } catch (error) {
      notifyAdminError(
        error instanceof Error ? error.message : "Failed to update videos from YouTube."
      );
    } finally {
      setIsUpdatingProjectVideos(false);
    }
  }, [selectedProject]);

  const handleAddProjectVideosFromYouTube = useCallback(async () => {
    if (!selectedProject) {
      notifyAdminError("Please select a project first.");
      return;
    }

    setIsStartingProjectAdd(true);

    try {
      const result = await startProjectYouTubeAdd(selectedProject);
      if (!result.ok || !result.run) {
        notifyAdminError(result.message || "Failed to add videos from YouTube.");
        return;
      }

      setProjectAddRun(result.run);
      if (result.run.status === "running" || result.run.status === "preparing") {
        setProjectAddOverlayOpen(true);
        return;
      }

      notifyAdminSuccess(result.run.message || "No new videos found on this channel.");
    } catch (error) {
      notifyAdminError(
        error instanceof Error ? error.message : "Failed to add videos from YouTube."
      );
    } finally {
      setIsStartingProjectAdd(false);
    }
  }, [selectedProject]);

  const handleCloseProjectAddOverlay = useCallback(() => {
    setProjectAddOverlayOpen(false);
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!selectedProject) {
      const message = "Please select a project first.";
      setSubmitErrorMsg(message);
      notifyAdminError(message);
      return;
    }

    setIsSubmitting(true);
    setSubmitErrorMsg("");

    if (episodeAlreadyExists) {
      const message = `Season ${parsedSeason}, episode ${parsedEpisode} already exists.`;
      setSubmitErrorMsg(message);
      notifyAdminError(message);
      setIsSubmitting(false);
      return;
    }

    try {
      const videoPayload = {
        title: title.trim(),
        url: videoUrl.trim(),
        thumbnail:
          thumbnail || matchedFetchedPosterPath || selectedVideo?.thumbnail,
        description: description.trim(),
        season: Number(season),
        episode: Number(episode),
        isPublished,
        tags: parsedTags,
        viewCount,
        likeCount,
        commentCount,
        duration,
        youtubeVideoId,
        youtubeChannelId,
      };
      const result =
        isEditingVideo && selectedVideo
          ? await updateChannelVideo(
              selectedProject,
              selectedVideo._id,
              videoPayload
            )
          : await createChannelVideo(selectedProject, videoPayload);

      if (!result.ok) {
        const message = result.message || "Failed to save video.";
        setSubmitErrorMsg(message);
        notifyAdminError(message);
        return;
      }

      if (result.video) {
        setVideos((currentVideos) =>
          [
            ...currentVideos.filter((video) => video._id !== result.video?._id),
            result.video,
          ].sort(
            (firstVideo, secondVideo) =>
              firstVideo.season - secondVideo.season ||
              firstVideo.episode - secondVideo.episode
          )
        );
      }

      notifyAdminSuccess(isEditingVideo ? "Video updated." : "Video added.");
      handleClose();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to create video.";
      setSubmitErrorMsg(message);
      notifyAdminError(message);
    } finally {
      setIsSubmitting(false);
    }
  }, [
    commentCount,
    description,
    duration,
    episode,
    episodeAlreadyExists,
    handleClose,
    isEditingVideo,
    isPublished,
    likeCount,
    matchedFetchedPosterPath,
    parsedEpisode,
    parsedSeason,
    parsedTags,
    season,
    selectedProject,
    selectedVideo,
    thumbnail,
    title,
    videoUrl,
    viewCount,
    youtubeChannelId,
    youtubeVideoId,
  ]);

  const handleDelete = useCallback(async () => {
    if (!selectedProject) {
      const message = "Please select a project first.";
      setSubmitErrorMsg(message);
      notifyAdminError(message);
      return;
    }

    if (!selectedVideo) {
      const message = "Please select a video first.";
      setSubmitErrorMsg(message);
      notifyAdminError(message);
      return;
    }

    setIsSubmitting(true);
    setSubmitErrorMsg("");

    try {
      const result = await deleteChannelVideo(
        selectedProject,
        selectedVideo._id
      );

      if (!result.ok) {
        const message = result.message || "Failed to delete video.";
        setSubmitErrorMsg(message);
        notifyAdminError(message);
        return;
      }

      setVideos((currentVideos) =>
        currentVideos.filter((video) => video._id !== selectedVideo._id)
      );
      notifyAdminSuccess("Video deleted.");
      handleClose();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to delete video.";
      setSubmitErrorMsg(message);
      notifyAdminError(message);
    } finally {
      setIsSubmitting(false);
    }
  }, [handleClose, selectedProject, selectedVideo]);

  const handleSelectProject = useCallback((projectId: string | null) => {
    setSelectedProject(projectId);
  }, []);

  const handleToggleSeason = useCallback((seasonNumber: number) => {
    setSelectedSeason((currentSeason) =>
      currentSeason === seasonNumber ? null : seasonNumber
    );
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProjects() {
      setLoading(true);
      setErrorMsg("");

      try {
        const result = await fetchChannelProjects({
          signal: controller.signal,
        });

        if (controller.signal.aborted) {
          return;
        }

        setLoading(false);

        if (!result.ok) {
          setErrorMsg(result.message);
          notifyAdminError(result.message || "Failed to load projects.");
          return;
        }

        setProjects(result.projects);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setLoading(false);
        const message =
          error instanceof Error ? error.message : "Failed to load projects.";
        setErrorMsg(message);
        notifyAdminError(message);
      }
    }

    loadProjects();

    return () => controller.abort("Channels tab unmounted");
  }, []);

  useEffect(() => {
    if (!selectedProject) {
      setVideos([]);
      setVideosErrorMsg("");
      setVideosLoading(false);
      return;
    }

    const controller = new AbortController();

    async function loadVideos() {
      setVideosLoading(true);
      setVideosErrorMsg("");

      try {
        const result = await fetchChannelVideos(selectedProject, {
          signal: controller.signal,
        });

        if (controller.signal.aborted) {
          return;
        }

        setVideosLoading(false);

        if (!result.ok) {
          setVideos([]);
          setVideosErrorMsg(result.message);
          notifyAdminError(result.message || "Failed to load videos.");
          return;
        }

        setVideos(result.videos);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setVideos([]);
        setVideosLoading(false);
        const message =
          error instanceof Error ? error.message : "Failed to load videos.";
        setVideosErrorMsg(message);
        notifyAdminError(message);
      }
    }

    loadVideos();

    return () => controller.abort("Selected project changed");
  }, [selectedProject]);

  useEffect(() => {
    setProjectAddOverlayOpen(false);
    setProjectAddRun(null);
    projectAddFinishNote.current = "";
  }, [selectedProject]);

  useEffect(() => {
    if (!selectedProject || !projectAddRun) {
      return;
    }
    if (projectAddRun.status !== "running" && projectAddRun.status !== "preparing") {
      return;
    }

    const projectId = selectedProject;
    let stopped = false;

    const poll = async () => {
      const result = await fetchProjectYouTubeAddRun(projectId);
      if (stopped || selectedProjectRef.current !== projectId || !result.ok || !result.run) {
        return;
      }

      setProjectAddRun(result.run);
      if (result.run.status !== "finished" && result.run.status !== "failed") {
        return;
      }

      const noteKey = `${projectId}:${result.run.status}:${result.run.counts.added}:${result.run.counts.failed}:${result.run.message}`;
      if (projectAddFinishNote.current === noteKey) {
        return;
      }
      projectAddFinishNote.current = noteKey;

      const videosResult = await fetchChannelVideos(projectId);
      if (selectedProjectRef.current !== projectId) {
        return;
      }
      if (videosResult.ok) {
        setVideos(videosResult.videos);
      }

      const succeeded = result.run.counts.added;
      const failed = result.run.counts.failed;
      const summary = `YouTube add finished. ${succeeded} succeeded, ${failed} failed.`;
      if (result.run.status === "failed" && succeeded === 0 && failed === 0) {
        notifyAdminError(result.run.message || "Failed to add videos from YouTube.");
        return;
      }
      if (failed > 0) {
        notifyAdmin(summary, "warning");
        return;
      }
      notifyAdminSuccess(summary);
    };

    const timer = setInterval(() => {
      void poll();
    }, 1000);
    void poll();

    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [projectAddRun?.status, selectedProject]);

  useEffect(() => {
    if (!thumbnail) {
      setThumbnailPreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(thumbnail);
    setThumbnailPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [thumbnail]);

  return {
    activeThumbnailPreviewUrl,
    commentCount,
    duration,
    description,
    episode,
    episodeAlreadyExists,
    errorMsg,
    handleClose,
    handleDelete,
    handleFetchFromYouTube,
    handleOpen,
    handleSelectProject,
    handleSelectedVideo,
    handleSubmit,
    handleAddProjectVideosFromYouTube,
    handleCloseProjectAddOverlay,
    handleUpdateProjectVideosFromYouTube,
    handleToggleSeason,
    isEditing,
    isEditingVideo,
    isFetchingYouTube,
    isPublished,
    isSubmitDisabled,
    isSubmitting,
    isStartingProjectAdd,
    isUpdatingProjectVideos,
    likeCount,
    loading,
    hasFetchedPoster: Boolean(matchedFetchedPosterPath),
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
  };
};
