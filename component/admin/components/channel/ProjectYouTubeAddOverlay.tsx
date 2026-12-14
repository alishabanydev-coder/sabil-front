"use client";

import { Button, Stack, Typography } from "@mui/material";

export type ProjectYouTubeAddState =
  | "pending"
  | "waiting"
  | "downloading"
  | "added"
  | "failed";

export type ProjectYouTubeAddVideo = {
  videoId: string;
  title: string;
  thumbnailUrl: string;
  publishedAt: string | null;
  state: ProjectYouTubeAddState | string;
  error: string;
};

export type ProjectYouTubeAddRun = {
  status: "idle" | "preparing" | "running" | "finished" | "failed" | string;
  message: string;
  counts: {
    total: number;
    pending: number;
    waiting: number;
    downloading: number;
    added: number;
    failed: number;
  };
  videos: ProjectYouTubeAddVideo[];
};

const STATE_LABEL: Record<string, string> = {
  pending: "Pending",
  waiting: "Waiting for YouTube",
  downloading: "Downloading",
  added: "Added",
  failed: "Failed",
};

function formatPublished(value: string | null) {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString();
}

type ProjectYouTubeAddOverlayProps = {
  run: ProjectYouTubeAddRun;
  onClose: () => void;
};

const ProjectYouTubeAddOverlay = ({ run, onClose }: ProjectYouTubeAddOverlayProps) => {
  const { counts } = run;

  return (
    <Stack
      sx={{
        position: "absolute",
        inset: 0,
        zIndex: 3,
        borderRadius: 2,
        overflow: "hidden",
        bgcolor: "rgba(8, 10, 16, 0.72)",
        backdropFilter: "blur(8px)",
        p: 2,
        gap: 1.5,
      }}
    >
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", gap: 1 }}>
        <Typography sx={{ fontWeight: 700 }}>Add from YouTube</Typography>
        <Button size="small" color="inherit" onClick={onClose}>
          Close
        </Button>
      </Stack>

      <Typography variant="body2" color="text.secondary">
        {`${counts.total} to add · ${counts.pending} pending · ${counts.waiting} waiting for YouTube · ${counts.downloading} downloading · ${counts.added} added · ${counts.failed} failed`}
      </Typography>

      {run.message ? (
        <Typography variant="body2">{run.message}</Typography>
      ) : null}

      <Stack sx={{ gap: 1, overflow: "auto", flex: 1, minHeight: 0, pr: 0.5 }}>
        {run.videos.map((video) => {
          const published = formatPublished(video.publishedAt);
          const stateLabel = STATE_LABEL[video.state] || video.state;

          return (
            <Stack
              key={video.videoId}
              direction="row"
              sx={{ gap: 1.5, alignItems: "center" }}
            >
              {video.thumbnailUrl ? (
                <img
                  src={video.thumbnailUrl}
                  alt=""
                  style={{
                    width: 96,
                    height: 54,
                    objectFit: "cover",
                    borderRadius: 6,
                    flexShrink: 0,
                  }}
                />
              ) : (
                <Stack
                  sx={{
                    width: 96,
                    height: 54,
                    borderRadius: 1,
                    flexShrink: 0,
                    bgcolor: "rgba(255,255,255,0.08)",
                  }}
                />
              )}
              <Stack sx={{ minWidth: 0, flex: 1 }}>
                <Typography variant="body2" noWrap>
                  {video.title || video.videoId}
                </Typography>
                <Typography
                  variant="caption"
                  color={video.state === "failed" ? "error" : "text.secondary"}
                >
                  {published ? `${published} · ${stateLabel}` : stateLabel}
                </Typography>
                {video.error ? (
                  <Typography variant="caption" color="error">
                    {video.error}
                  </Typography>
                ) : null}
              </Stack>
            </Stack>
          );
        })}
      </Stack>
    </Stack>
  );
};

export default ProjectYouTubeAddOverlay;
