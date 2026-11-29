"use client";

import { useEffect, useRef } from "react";
import {
  Box,
  Skeleton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import Image from "next/image";
import { useRouter } from "next/navigation";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import NavigateNextRoundedIcon from "@mui/icons-material/NavigateNextRounded";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, FreeMode } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import "swiper/css/free-mode";
import type { VideoData } from "./navbarTypes";

const SLIDES_OFFSET_AFTER = {
  sm: 50,
  md: 85,
  lg: 85,
  xl: 90,
} as const;

const RAIL_SKELETON_COUNT = 4;

type ChannelFeaturedRailProps = {
  videos: VideoData[];
  isLoading?: boolean;
  label?: string;
};

const railRootSx = {
  display: { xs: "none", sm: "flex" },
  width: "82%",
  mx: "auto",
  alignItems: "center",
  gap: { sm: 1, md: 1.6 },
  my: { sm: 1, md: 3 },
  zIndex: 100,
} as const;

const railTrackSx = {
  position: "relative",
  flex: 1,
  minWidth: 0,
  borderRadius: 8,
  overflow: "hidden",
  bgcolor: "primary.light",
  px: { sm: 1.5, md: 2 },
  py: { sm: 0.5, md: 0 },
  pr: { sm: 1, md: 0 },
} as const;

function FeaturedRailLabel({ label }: { label: string }) {
  return (
    <Stack
      direction="row"
      sx={{
        alignItems: "center",
        gap: 1,
        flexShrink: 0,
        maxWidth: { sm: 100, md: 150, xl: 180 },
      }}
    >
      <Box
        sx={{
          width: { sm: 36, md: 48, lg: 52, xl: 58 },
          height: { sm: 36, md: 48, lg: 52, xl: 58 },
          borderRadius: "50%",
          bgcolor: "primary.main",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          boxShadow: 2,
        }}
      >
        <StarRoundedIcon
          sx={{
            transform: "rotate(35deg)",
            color: "#f1d332",
            fontSize: { sm: 28, md: 36, lg: 45, xl: 48 },
          }}
        />
      </Box>
      <Typography
        sx={{
          color: "primary.main",
          fontWeight: 900,
          fontSize: { sm: 12, md: 18, lg: 22, xl: 26 },
          lineHeight: 1.15,
          letterSpacing: 0.5,
          textTransform: "lowercase",
        }}
      >
        {label}
      </Typography>
    </Stack>
  );
}

export default function ChannelFeaturedRail({
  videos,
  isLoading = false,
  label = "featured on video",
}: ChannelFeaturedRailProps) {
  const router = useRouter();
  const theme = useTheme();
  const nextElRef = useRef<HTMLDivElement>(null);
  const swiperRef = useRef<SwiperType | null>(null);

  const isXl = useMediaQuery(theme.breakpoints.up("xl"));
  const isLg = useMediaQuery(theme.breakpoints.up("lg"));
  const isMd = useMediaQuery(theme.breakpoints.up("md"));

  const slidesOffsetAfter = isXl
    ? SLIDES_OFFSET_AFTER.xl
    : isLg
    ? SLIDES_OFFSET_AFTER.lg
    : isMd
    ? SLIDES_OFFSET_AFTER.md
    : SLIDES_OFFSET_AFTER.sm;

  useEffect(() => {
    const swiper = swiperRef.current;
    if (!swiper || swiper.destroyed) return;
    swiper.params.slidesOffsetAfter = slidesOffsetAfter;
    swiper.update();
  }, [slidesOffsetAfter]);

  if (isLoading || videos.length === 0) {
    return (
      <Stack direction="row" sx={railRootSx}>
        <FeaturedRailLabel label={label} />
        <Box sx={{ ...railTrackSx, py: { sm: 1, md: 1 } }}>
          <Stack
            direction="row"
            sx={{
              gap: "14px",
              overflow: "hidden",
              alignItems: "center",
              pr: { sm: 8, md: 12 },
            }}
          >
            {Array.from({ length: RAIL_SKELETON_COUNT }, (_, index) => (
              <Skeleton
                key={`rail-skeleton-${index}`}
                variant="rounded"
                animation="pulse"
                sx={{
                  flexShrink: 0,
                  width: { sm: "18vw", md: "20vw", lg: "20vw", xl: "22vw" },
                  aspectRatio: "16 / 9",
                  height: "auto",
                  borderRadius: 5,
                  bgcolor: "rgba(255,255,255,0.55)",
                }}
              />
            ))}
          </Stack>

          <Box
            aria-hidden
            sx={{
              pointerEvents: "none",
              position: "absolute",
              top: 0,
              right: 0,
              bottom: 0,
              width: { sm: 90, md: 140 },
              borderRadius: "0 32px 32px 0",
              background: (t) =>
                `linear-gradient(to right, transparent 0%, ${t.palette.primary.light} 40%, ${t.palette.primary.light} 100%)`,
              zIndex: 4,
            }}
          />

          <Skeleton
            variant="circular"
            animation="wave"
            sx={{
              position: "absolute",
              right: { sm: 14, md: 24 },
              top: "50%",
              transform: "translateY(-50%)",
              zIndex: 5,
              width: { sm: 34, md: 42 },
              height: { sm: 34, md: 42 },
              bgcolor: "rgba(255,255,255,0.7)",
            }}
          />
        </Box>
      </Stack>
    );
  }

  return (
    <Stack direction="row" sx={railRootSx}>
      <FeaturedRailLabel label={label} />

      <Box
        sx={{
          ...railTrackSx,
          "& .swiper": {
            width: "100%",
            overflow: "hidden",
            py: 1,
          },
          "& .swiper-slide": {
            width: "auto",
            height: "auto",
          },
        }}
      >
        <Swiper
          modules={[Navigation, FreeMode]}
          slidesPerView="auto"
          spaceBetween={14}
          slidesOffsetAfter={slidesOffsetAfter}
          navigation={{
            nextEl: nextElRef.current,
          }}
          onBeforeInit={(swiper) => {
            const navigation = swiper.params.navigation;
            if (navigation && typeof navigation !== "boolean") {
              navigation.nextEl = nextElRef.current;
            }
          }}
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          breakpoints={{
            600: {
              spaceBetween: 8,
            },
            1200: {
              spaceBetween: 15,
            },
            1440: {
              spaceBetween: 18,
            },
            1640: {
              spaceBetween: 24,
            },
          }}
        >
          {videos.map((video) => (
            <SwiperSlide key={video._id}>
              <Box
                onClick={() => router.push(`/app/watch/${video._id}`)}
                sx={{
                  position: "relative",
                  width: { sm: "25vw", md: "22vw", lg: "20vw", xl: "20vw" },
                  aspectRatio: "16 / 9",
                  borderRadius: { sm: 4, md: 5, lg: 6, xl: 8 },
                  overflow: "hidden",
                  bgcolor: "white",
                  border: "1px solid",
                  borderColor: "divider",
                  cursor: "pointer",
                  boxShadow: 0.5,
                  transition: "transform 0.2s ease, box-shadow 0.2s ease",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: 4,
                  },
                }}
              >
                <Image
                  src={video.thumbnail}
                  alt={video.title}
                  fill
                  sizes="210px"
                  style={{ objectFit: "cover", scale: "1.03" }}
                />
              </Box>
            </SwiperSlide>
          ))}
        </Swiper>

        <Box
          aria-hidden
          sx={{
            pointerEvents: "none",
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            width: { sm: 90, md: 140 },
            borderRadius: "0 32px 32px 0",
            background: (t) =>
              `linear-gradient(to right, transparent 0%, ${t.palette.primary.light} 40%, ${t.palette.primary.light} 100%)`,
            zIndex: 4,
          }}
        />

        <Box
          ref={nextElRef}
          onClick={() => swiperRef.current?.slideNext()}
          sx={{
            position: "absolute",
            right: { sm: 14, md: 24 },
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 5,
            width: { sm: 34, md: 42 },
            height: { sm: 34, md: 42 },
            borderRadius: "50%",
            bgcolor: "#fff",
            border: (t) => `2px solid ${t.palette.primary.main}`,
            color: "error.main",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            boxShadow: 3,
            transition: "transform 0.2s ease",
            "&:hover": {
              transform: "translateY(-50%) scale(1.06)",
            },
          }}
        >
          <NavigateNextRoundedIcon sx={{ fontSize: { sm: 26, md: 32 } }} />
        </Box>
      </Box>
    </Stack>
  );
}
