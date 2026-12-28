"use client";

import Image from "next/image";
import { useLayoutEffect, useMemo, useState } from "react";
import { Box, Stack } from "@mui/material";
import AppCataloguePage from "./component/appCatalogue/AppCataloguePage";
import AppCatalogueCapacitor from "./component/appCatalogue/AppCatalogueCapacitor";
import Navbar from "./component/Navbar";
import AppRouteLoader from "./component/AppRouteLoader";
import { useAppDisplayMode } from "@/lib/useAppDisplayMode";
import {
  getStoredCatalogueNav,
  persistCatalogueNav,
} from "../../lib/catalogueNav";
import { APP_GRADIENT } from "./appGradient";
import SearchLayout from "./component/searchLayout/SearchOverlay";
import ToolbarOverlay from "./component/toolbar/ToolbarOverlay";

type NavigationButtonData = {
  id: string;
  type: "home" | "project";
  title: string;
  image: string;
  projectId?: string;
};

type VideoData = {
  _id: string;
  projectId: string;
  title: string;
  thumbnail: string;
  season?: number;
  episode?: number;
};

const AppIndex = ({
  navigationButtons,
  homeVideos,
  suggestedVideos,
  featuredByProjectId,
  allVideos,
}: {
  navigationButtons: NavigationButtonData[];
  homeVideos: VideoData[];
  suggestedVideos: VideoData[];
  featuredByProjectId: Record<string, VideoData[]>;
  allVideos: VideoData[];
}) => {
  const [selectedNav, setSelectedNavState] = useState<string>("home");
  const displayMode = useAppDisplayMode();
  const allowedNavIds = useMemo(
    () => navigationButtons.map((button) => button.id),
    [navigationButtons]
  );

  useLayoutEffect(() => {
    setSelectedNavState(getStoredCatalogueNav(allowedNavIds));
  }, [allowedNavIds]);

  const setSelectedNav = (nav: string) => {
    persistCatalogueNav(nav);
    setSelectedNavState(nav);
  };

  const selectedVideos = useMemo(() => {
    if (selectedNav === "home") {
      return homeVideos;
    }

    return allVideos
      .filter((video) => video.projectId === selectedNav)
      .reverse();
  }, [allVideos, homeVideos, selectedNav]);

  const featuredVideos = useMemo(
    () =>
      selectedNav === "home" ? [] : featuredByProjectId[selectedNav] || [],
    [featuredByProjectId, selectedNav]
  );

  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isToolbarOpen, setIsToolbarOpen] = useState<boolean>(false);

  const closeSearch = () => {
    setIsSearchOpen(false);
  };
  const openSearch = () => {
    setIsSearchOpen(true);
  };

  const closeToolbar = () => {
    setIsToolbarOpen(false);
  };
  const openToolbar = () => {
    setIsToolbarOpen(true);
  };

  const catalogueProps = {
    navigationButtons,
    selectedVideos,
    homeVideos,
    suggestedVideos,
    featuredVideos,
    allVideos,
    selectedNav,
  };

  if (displayMode === "pending") {
    return <AppRouteLoader />;
  }

  const isNative = displayMode === "native";
  const isMobile = displayMode === "mobile";

  const isDesktop = !isNative && !isMobile;
  const navbar = (
    <Navbar
      openSearch={openSearch}
      displayMode={displayMode}
      navigationButtons={navigationButtons}
      selectedNav={selectedNav}
      setSelectedNav={setSelectedNav}
      allVideos={allVideos}
      suggestedVideos={suggestedVideos}
    />
  );

  return (
    <Stack
      sx={{
        position: isDesktop ? "relative" : undefined,
        width: "100%",
        height: isNative ? "100%" : isMobile ? "100dvh" : "auto",
        overflow: isNative || isMobile ? "hidden" : "visible",
        backgroundImage: isNative || isMobile ? APP_GRADIENT : "none",
      }}
    >
      {isDesktop && (
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            aspectRatio: "1448 / 503",
            zIndex: 0,
            pointerEvents: "none",
          }}
        >
          <Image
            src="/application-background.webp"
            alt=""
            fill
            priority
            sizes="100vw"
            style={{ objectFit: "cover", objectPosition: "center top" }}
          />
        </Box>
      )}

      <SearchLayout
        isOpen={isSearchOpen}
        closeFn={closeSearch}
        allVideos={allVideos}
        isNative={isNative}
      />

      <ToolbarOverlay
        open={isToolbarOpen}
        onClose={closeToolbar}
        videos={allVideos}
        navigationButtons={navigationButtons}
        isNative={isNative}
      />

      {isDesktop ? (
        <Box sx={{ position: "relative", zIndex: 1 }}>{navbar}</Box>
      ) : (
        navbar
      )}

      <Box
        sx={{
          position: "relative",
          zIndex: isDesktop ? 1 : undefined,
          display: "flex",
          flexDirection: "column",
          flex: 1,
          minHeight: 0,
        }}
      >
        {isNative ? (
          <AppCatalogueCapacitor
            {...catalogueProps}
            isNative={isNative}
            openToolbar={openToolbar}
          />
        ) : (
          <AppCataloguePage {...catalogueProps} openToolbar={openToolbar} />
        )}
      </Box>
    </Stack>
  );
};

export default AppIndex;
