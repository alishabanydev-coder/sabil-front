"use client";

import { useLayoutEffect, useMemo, useState } from "react";
import { Box, Stack } from "@mui/material";
import AppCataloguePage from "./component/appCatalogue/AppCataloguePage";
import AppCatalogueCapacitor from "./component/appCatalogue/AppCatalogueCapacitor";
import Navbar from "./component/Navbar";
import ToolbarOverlay from "./component/ToolbarOverlay";
import AppRouteLoader from "./component/AppRouteLoader";
// import { useToolbar } from "./hooks/toolbarHook";
import { useAppDisplayMode } from "@/lib/useAppDisplayMode";
import {
  getStoredCatalogueNav,
  persistCatalogueNav,
} from "../../lib/catalogueNav";
import { APP_GRADIENT } from "./appGradient";
import SearchLayout from "./component/SearchOverlay";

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
  // const toolbar = useToolbar(allVideos, selectedNav);

  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);

  const closeSearch = () => {
    setIsSearchOpen(false);
  };
  const openSearch = () => {
    setIsSearchOpen(true);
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

  return (
    <Stack
      sx={{
        width: "100%",
        height: isNative ? "100%" : isMobile ? "100dvh" : "auto",
        overflow: isNative || isMobile ? "hidden" : "visible",
        backgroundImage: isNative || isMobile ? APP_GRADIENT : "none",
      }}
    >
      <SearchLayout
        isOpen={isSearchOpen}
        closeFn={closeSearch}
        allVideos={allVideos}
      />
      <Navbar
        openSearch={openSearch}
        displayMode={displayMode}
        navigationButtons={navigationButtons}
        selectedNav={selectedNav}
        setSelectedNav={setSelectedNav}
        allVideos={allVideos}
        suggestedVideos={suggestedVideos}
      />

      <Box
        sx={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          flex: 1,
          minHeight: 0,
        }}
      >
        {isNative ? (
          <AppCatalogueCapacitor {...catalogueProps} isNative={isNative} />
        ) : (
          <AppCataloguePage {...catalogueProps} />
        )}

        {/* <ToolbarOverlay open={toolbar.open} onClose={toolbar.close} /> */}
      </Box>
    </Stack>
  );
};

export default AppIndex;
