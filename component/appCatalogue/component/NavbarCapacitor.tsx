"use client";

import Image from "next/image";
import LogoutIcon from "@mui/icons-material/Logout";
import { alpha, IconButton, Skeleton, Stack } from "@mui/material";
import { Swiper, SwiperSlide } from "swiper/react";
import { useNavbarController } from "./useNavbarController";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import type { NavbarProps } from "./navbarTypes";
import "swiper/css";

const NAV_SKELETON_COUNT = 4;

const IconButtonSx = {
  width: 50,
  height: 50,
  p: 0,
  color: "#fff",
  bgcolor: "secondary.main",
  border: "1px solid",
  borderColor: "#fff",
  boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.4)",
  "& svg": {
    fontSize: 30,
  },
  "&:hover": {
    bgcolor: "secondary.light",
  },
};

const NavbarCapacitor = ({
  navigationButtons,
  selectedNav,
  setSelectedNav,
  openSearch,
}: NavbarProps) => {
  const { handleLogout } = useNavbarController();

  return (
    <Stack
      direction="row"
      sx={{
        width: "100%",
        height: "28%",
        minHeight: 0,
        flexShrink: 0,
        alignItems: "center",
        px: 2,
        gap: 1.5,
        // pl: "max(16px, env(safe-area-inset-left))",
        pr: "max(16px, env(safe-area-inset-right))",
        pt: "env(safe-area-inset-top)",
      }}
    >
      <Stack
        sx={{
          flexShrink: 0,
          height: 84,
          width: 84,
          mt: 2,
          position: "relative",
        }}
      >
        <Image
          aria-label="logo"
          src="/mobile-app-logo.jpg"
          alt="sabeel kids logo"
          fill
          sizes="80px"
          style={{ objectFit: "contain" }}
        />
      </Stack>

      <Stack
        sx={{
          flex: 1,
          minWidth: 0,
          height: "100%",
          px: 1,
          justifyContent: "center",
          mt: 1,
          "& .swiper": {
            width: "100%",
            height: "100%",
          },
          "& .swiper-wrapper": {
            height: "100%",
          },
          "& .swiper-slide": {
            width: "auto",
            height: "100%",
            display: "flex",
            alignItems: "center",
          },
        }}
      >
        <Swiper
          slidesPerView="auto"
          spaceBetween={8}
          watchOverflow
          centerInsufficientSlides
          style={{ width: "100%", height: "100%" }}
        >
          {navigationButtons.length > 0
            ? navigationButtons.map((item) => {
                const buttonId =
                  item.type === "project" && item.projectId
                    ? item.projectId
                    : "home";
                const isSelected = selectedNav === buttonId;

                return (
                  <SwiperSlide key={item.id}>
                    <Stack
                      role="button"
                      aria-label={`navigation button ${item.title}`}
                      onClick={() => setSelectedNav(buttonId)}
                      tabIndex={0}
                      sx={{
                        height: "58%",
                        aspectRatio: "1 / .88",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        boxShadow: isSelected ? 4 : 3,
                        borderRadius: 5,
                        p: 0.6,
                        bgcolor: (theme) =>
                          isSelected
                            ? alpha(theme.palette.primary.main, 0.9)
                            : alpha(theme.palette.background.paper, 1),
                        border: "3px solid",
                        borderColor: (theme) =>
                          isSelected
                            ? "#6FDBF4"
                            : alpha(theme.palette.background.paper, 1),
                      }}
                    >
                      <Image
                        aria-label={`navigation button image ${item.title}`}
                        src={item.image}
                        alt={item.title}
                        width={72}
                        height={72}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "contain",
                        }}
                      />
                    </Stack>
                  </SwiperSlide>
                );
              })
            : Array.from({ length: NAV_SKELETON_COUNT }, (_, index) => (
                <SwiperSlide key={`nav-skeleton-${index}`}>
                  <Skeleton
                    variant="rounded"
                    animation="wave"
                    sx={{
                      height: "72%",
                      aspectRatio: "1 / 1",
                      borderRadius: 2,
                    }}
                  />
                </SwiperSlide>
              ))}
        </Swiper>
      </Stack>

      <Stack
        direction="row"
        sx={{
          flexShrink: 0,
          gap: 1,
          alignItems: "center",
        }}
      >
        <IconButton aria-label="search" sx={IconButtonSx} onClick={openSearch}>
          <SearchRoundedIcon />
        </IconButton>

        <IconButton
          aria-label="logout"
          onClick={handleLogout}
          sx={IconButtonSx}
        >
          <LogoutIcon sx={{ fontSize: 22 }} />
        </IconButton>
      </Stack>
    </Stack>
  );
};

export default NavbarCapacitor;
