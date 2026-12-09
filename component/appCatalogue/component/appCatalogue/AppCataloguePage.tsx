"use client";

import { Box, keyframes, Skeleton, Stack, Typography } from "@mui/material";
import { useMemo, useState } from "react";
import ChannelFeaturedRail from "../ChannelFeaturedRail";
import type { AppCatalogueProps, VideoData } from "../navbarTypes";
import AppCataloguePageCard from "./component/AppCataloguePageCard";
import EditHeader from "./component/EditHeader";

const CARD_SKELETON_COUNT = 6;

const cardEnter = keyframes`
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

export type CatalogueSort = "latest" | "popular" | "oldest";

function videoRecency(video: VideoData, index: number) {
  const dated = video as VideoData & {
    createdAt?: string;
    publishedAt?: string;
  };
  const parsed = Date.parse(dated.publishedAt || dated.createdAt || "");
  if (Number.isFinite(parsed)) {
    return parsed;
  }

  if (/^[a-f\d]{24}$/i.test(video._id)) {
    return Number.parseInt(video._id.slice(0, 8), 16);
  }

  return -index;
}

function videoPopularity(video: VideoData) {
  return (Number(video.viewCount) || 0) + (Number(video.appViewCount) || 0);
}

function sortCatalogueVideos(videos: VideoData[], sort: CatalogueSort) {
  return videos
    .map((video, index) => ({ video, index }))
    .sort((left, right) => {
      if (sort === "popular") {
        const byViews =
          videoPopularity(right.video) - videoPopularity(left.video);
        if (byViews !== 0) {
          return byViews;
        }
      }

      const byTime =
        videoRecency(right.video, right.index) -
        videoRecency(left.video, left.index);
      if (sort === "oldest") {
        return -byTime || left.index - right.index;
      }

      return byTime || left.index - right.index;
    })
    .map((item) => item.video);
}

export default function AppCataloguePage({
  navigationButtons,
  selectedVideos,
  homeVideos,
  suggestedVideos,
  featuredVideos,
  allVideos,
  selectedNav = "home",
  openToolbar,
}: AppCatalogueProps) {
  const isHome = selectedNav === "home";
  const [sort, setSort] = useState<CatalogueSort>("latest");
  const displayedVideos = useMemo(
    () => (isHome ? sortCatalogueVideos(selectedVideos, sort) : selectedVideos),
    [isHome, selectedVideos, sort]
  );

  const isCatalogueLoading =
    navigationButtons.length === 0 &&
    homeVideos.length === 0 &&
    suggestedVideos.length === 0 &&
    allVideos.length === 0;

  return (
    <Stack
      sx={{
        gap: 1,
        color: "#fff",
        pt: isHome
          ? { xs: 3, sm: 7, md: 5, lg: 3 }
          : { xs: 3, sm: 2, md: 2, lg: 1 },
        pb: 2,
        flex: { xs: 1, sm: "none" },
        minHeight: { xs: 0, sm: "auto" },
        overflow: { xs: "auto", sm: "visible" },
        WebkitOverflowScrolling: { xs: "touch", sm: "auto" },
      }}
    >
      {isHome ? (
        <>
          <EditHeader openToolbar={openToolbar} sort={sort} setSort={setSort} isHome={isHome} />

          <Typography
            variant="h6"
            sx={{
              display: { xs: "none", sm: "block" },
              width: "82%",
              mx: "auto",
              textAlign: "start",
              fontWeight: 800,
              fontSize: { xs: 24, md: 36 },
              textTransform: "uppercase",
              color: "primary.main",
            }}
          >
            Explore by theme
          </Typography>
        </>
      ) : (
        <>
          <ChannelFeaturedRail
            videos={featuredVideos}
            isLoading={isCatalogueLoading}
          />
          <EditHeader openToolbar={openToolbar} sort={sort} setSort={setSort} isHome={isHome} />
        </>
      )}

      {/* cards */}
      <Stack
        sx={{
          display: "grid",
          width: { xs: "88%", sm: "82%" },
          mx: "auto",
          gap: { xs: 1, md: 3 },
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            md: "repeat(3, 1fr)",
          },
        }}
      >
        {isCatalogueLoading
          ? Array.from({ length: CARD_SKELETON_COUNT }, (_, index) => (
              <Stack
                key={`card-skeleton-${index}`}
                sx={{
                  width: "100%",
                  pb: 0.5,
                  border: "1px solid #aaa",
                  borderRadius: 2,
                  overflow: "hidden",
                }}
              >
                <Skeleton
                  variant="rectangular"
                  animation="wave"
                  sx={{ width: "100%", height: { xs: 101, md: 182 } }}
                />
                <Stack
                  direction="row"
                  sx={{ pl: 0.8, gap: 1, alignItems: "center", pt: 0.5 }}
                >
                  <Skeleton
                    variant="circular"
                    animation="wave"
                    sx={{
                      width: { xs: 30, md: 46 },
                      height: { xs: 30, md: 46 },
                      flexShrink: 0,
                    }}
                  />
                  <Stack sx={{ width: "100%", gap: 0.75 }}>
                    <Skeleton
                      variant="rectangular"
                      animation="wave"
                      sx={{
                        width: "80%",
                        height: { xs: 12, md: 18 },
                        borderRadius: 1,
                      }}
                    />
                    <Skeleton
                      variant="rectangular"
                      animation="wave"
                      sx={{
                        width: "55%",
                        height: { xs: 10, md: 12 },
                        borderRadius: 1,
                      }}
                    />
                  </Stack>
                </Stack>
              </Stack>
            ))
          : displayedVideos.map((item) => (
              <Box
                key={`${sort}-${item._id}`}
                sx={{
                  animation: `${cardEnter} 540ms cubic-bezier(0.22, 1, 0.36, 1) both`,
                  "@media (prefers-reduced-motion: reduce)": {
                    animation: "none",
                  },
                }}
              >
                <AppCataloguePageCard video={item} />
              </Box>
            ))}
      </Stack>
    </Stack>
  );
}
