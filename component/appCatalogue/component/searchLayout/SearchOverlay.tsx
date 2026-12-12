"use client";

import {
  Alert,
  Box,
  Stack,
  Typography,
  IconButton,
  Dialog,
  Fade,
  InputAdornment,
  OutlinedInput,
  Button,
  Snackbar,
} from "@mui/material";
import Image from "next/image";
import CloseIcon from "@mui/icons-material/Close";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import MicRoundedIcon from "@mui/icons-material/MicRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Capacitor } from "@capacitor/core";
import { Keyboard } from "@capacitor/keyboard";
import { SearchLayoutProps } from "./types/searchTypes";
import {
  MicWaveIcon,
  openingAnimationSearchBar,
  openingAnimationSuggestionStack,
  searchRank,
  SearchReactionStat,
  searchResultIn,
  SearchViewStat,
  STATS,
  videoStatCount,
} from "./util/UIUtils";
import {
  collectCatalogueWords,
  searchWords,
  videoMatchesQuery,
} from "./util/spellingMatch";
import { useVoiceSearch } from "./util/useVoiceSearch";

const costumeList = [
  "Yusuf Aur Maryam",
  "Karbala",
  "Imam Ali",
  "story",
  "Song",
  "Panjtan",
  "Mother",
  "Eid",
];

const SearchLayout = ({
  isOpen,
  closeFn,
  allVideos,
  isNative = false,
}: SearchLayoutProps) => {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const hidingKeyboardRef = useRef(false);
  const committingRef = useRef(false);
  const [word, setWord] = useState<string>("");
  const [focused, setFocused] = useState(false);
  const [submittedQuery, setSubmittedQuery] = useState<string | null>(null);
  const {
    listening,
    supported,
    hint,
    clearHint,
    toggleListening,
    stopListening,
  } = useVoiceSearch({
    onTranscript: setWord,
  });

  const closeSearchModal = () => {
    if (inputRef.current) {
      inputRef.current.readOnly = false;
    }
    stopListening();
    setWord("");
    setFocused(false);
    setSubmittedQuery(null);
    closeFn();
  };

  const handleWordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setWord(event.target.value);
  };

  const query = word.trim().toLowerCase();

  const hideKeyboardKeepFocus = () => {
    const input = inputRef.current;
    if (!input) {
      return;
    }

    hidingKeyboardRef.current = true;
    input.readOnly = true;

    const restoreFocus = () => {
      if (document.activeElement !== input) {
        input.focus({ preventScroll: true });
      }
      window.setTimeout(() => {
        hidingKeyboardRef.current = false;
      }, 120);
    };

    if (Capacitor.isPluginAvailable("Keyboard")) {
      void Keyboard.hide()
        .then(restoreFocus)
        .catch(() => {
          input.blur();
          window.setTimeout(restoreFocus, 40);
        });
      return;
    }

    input.blur();
    window.setTimeout(restoreFocus, 40);
  };

  const commitSearch = () => {
    if (!isNative || committingRef.current) {
      return;
    }
    committingRef.current = true;
    setSubmittedQuery(query);
    hideKeyboardKeepFocus();
    window.setTimeout(() => {
      committingRef.current = false;
    }, 250);
  };

  const handleSearchKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key !== "Enter") {
      return;
    }
    event.preventDefault();
    commitSearch();
  };

  const clearSearch = () => {
    stopListening();
    setWord("");
    setSubmittedQuery(null);
    if (inputRef.current) {
      inputRef.current.readOnly = false;
    }
  };

  const catalogueWords = useMemo(
    () => collectCatalogueWords(allVideos.map((video) => video.title)),
    [allVideos]
  );

  const filteredVideos = useMemo(() => {
    const queryWords = searchWords(query);
    if (queryWords.length === 0) {
      return [];
    }

    return allVideos
      .filter((video) =>
        videoMatchesQuery(video.title, queryWords, catalogueWords)
      )
      .sort((left, right) => {
        const leftRank = searchRank(left.title, queryWords, catalogueWords);
        const rightRank = searchRank(right.title, queryWords, catalogueWords);
        return leftRank.tier - rightRank.tier || rightRank.hits - leftRank.hits;
      });
  }, [allVideos, catalogueWords, query]);

  const hasResults = filteredVideos.length > 0;
  const showFullResults =
    hasResults && (!isNative || (submittedQuery !== null && submittedQuery === query));
  const showImagePreview = isNative && hasResults && !showFullResults;
  const searchDocked = isNative ? focused || hasResults : hasResults;
  const showSuggestions = !isNative || (!focused && query.length === 0);

  return (
    <Dialog
      open={isOpen}
      fullScreen
      onClose={closeSearchModal}
      slots={{ transition: Fade }}
      slotProps={{
        transition: { timeout: 350 },
      }}
      sx={{
        "& .MuiDialog-paper": {
          direction: "ltr",
          background: "transparent",
        },
      }}
    >
      <Box
        sx={{
          position: "absolute",
          top: { xs: 15, md: 14, lg: 16 },
          right: { xs: 15, sm: 20, md: 25, lg: 30, xl: 36 },
        }}
      >
        <IconButton onClick={closeSearchModal}>
          <CloseIcon
            sx={{
              fontSize: { xs: 24, sm: 28, md: 32, xl: 36 },
              color: "primary.main",
            }}
          />
        </IconButton>
      </Box>

      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "rgba(250, 250, 250, 0.8)",
          overflow: "auto",
          overflowY: "auto",
          overflowX: "hidden",
        }}
      >
        <Stack
          sx={{
            position: "relative",
            width: { xs: "80%", md: "75%" },
            minHeight: searchDocked ? "100%" : "auto",
            mx: "auto",
            my: searchDocked ? 0 : "auto",
            pt: searchDocked ? 5 : 0,
            gap: 1,
            flexShrink: 0,
          }}
        >
          <Box
            component="form"
            onSubmit={(event) => {
              event.preventDefault();
              commitSearch();
            }}
            sx={{
              position: "sticky",
              top: searchDocked
                ? 10
                : {
                    xs: "calc(50% - 100px)",
                    sm: 10,
                    // sm: "calc(50% - 220px)",
                    md: "calc(50% - 84px)",
                    lg: "calc(50% - 72px)",
                  },
              zIndex: 1,
              width: "100%",
              flexShrink: 0,
              transition: "top .3s ease",
            }}
          >
          <OutlinedInput
            id="outlined-basic"
            inputRef={inputRef}
            value={word}
            onChange={handleWordChange}
            onFocus={() => {
              if (isNative) {
                setFocused(true);
              }
            }}
            onBlur={() => {
              if (!isNative || hidingKeyboardRef.current) {
                return;
              }
              setFocused(false);
              if (inputRef.current) {
                inputRef.current.readOnly = false;
              }
            }}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search..."
            inputProps={{
              enterKeyHint: isNative ? "search" : undefined,
              onPointerDown: () => {
                const input = inputRef.current;
                if (input?.readOnly) {
                  input.readOnly = false;
                }
              },
            }}
            sx={{
              width: "100%",
              mx: "auto",
              flexShrink: 0,
              borderRadius: 10,
              bgcolor: "#fff",
              animation: `${openingAnimationSearchBar} .8s ease`,
              "&.MuiOutlinedInput-root": {
                borderRadius: 10,
                bgcolor: "#fff",
                px: { xs: 0.8, sm: 1, md: 1.2, lg: 1.5, xl: 1.8 },
                "& input": {
                  fontSize: { xs: 16, sm: 20, md: 22, lg: 24, xl: 26 },
                  height: { xs: 30, sm: 40, md: 45, lg: 54, xl: 64 },
                  py: 1,
                  zIndex: 2,
                },
                "& fieldset": {
                  borderRadius: 10,
                  borderWidth: 2,
                  borderColor: "primary.main",
                },
                "&:hover": {
                  "& fieldset": {
                    borderRadius: 10,
                    borderWidth: 2,
                    borderColor: "primary.light",
                  },
                },
              },
            }}
            startAdornment={
              <InputAdornment
                position="start"
                sx={{
                  p: 0.5,
                  maxHeight: "none",
                  bgcolor: "primary.main",
                  borderRadius: "50%",
                }}
              >
                <SearchRoundedIcon
                  sx={{
                    color: "white",
                    fontSize: { xs: 24, sm: 30, md: 32, lg: 36, xl: 40 },
                  }}
                />
              </InputAdornment>
            }
            endAdornment={
              <InputAdornment position="end" sx={{ gap: 0.25 }}>
                {word ? (
                  <IconButton
                    type="button"
                    aria-label="clear search"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={clearSearch}
                    sx={{
                      p: 0.5,
                      maxHeight: "none",
                    }}
                  >
                    <CloseRoundedIcon
                      sx={{
                        color: "primary.main",
                        fontSize: { xs: 22, sm: 26, md: 28, lg: 32, xl: 36 },
                      }}
                    />
                  </IconButton>
                ) : null}
                <IconButton
                  type="button"
                  aria-label={
                    listening ? "stop listening" : "search by voice"
                  }
                  onClick={toggleListening}
                  sx={{
                    p: 0.5,
                    maxHeight: "none",
                  }}
                >
                  {listening ? (
                    <MicWaveIcon
                      sx={{
                        color: "primary.main",
                        fontSize: { xs: 24, sm: 30, md: 32, lg: 36, xl: 40 },
                      }}
                    />
                  ) : (
                    <MicRoundedIcon
                      sx={{
                        color: supported ? "primary.main" : "action.disabled",
                        fontSize: { xs: 24, sm: 30, md: 32, lg: 36, xl: 40 },
                      }}
                    />
                  )}
                </IconButton>
              </InputAdornment>
            }
          />
          </Box>

          <Snackbar
            open={Boolean(hint)}
            autoHideDuration={hint?.severity === "error" ? 7000 : 5000}
            onClose={(_event, reason) => {
              if (reason === "clickaway") {
                return;
              }
              clearHint();
            }}
            anchorOrigin={{ vertical: "top", horizontal: "center" }}
            sx={{ zIndex: (theme) => theme.zIndex.modal + 2 }}
          >
            <Alert
              severity={hint?.severity ?? "info"}
              variant="filled"
              onClose={clearHint}
              sx={{
                width: "100%",
                minWidth: { xs: 280, sm: 420 },
                maxWidth: 640,
                alignItems: "center",
                fontWeight: 700,
              }}
            >
              {hint?.message}
            </Alert>
          </Snackbar>

          {showSuggestions ? (
          <Stack
            sx={{
              width: { xs: "98%", md: "96%" },
              mx: "auto",
              flexDirection: "row",
              flexWrap: "wrap",
              alingItems: "center",
              justifyContent: "start",
              gap: 1,
              animation: `${openingAnimationSuggestionStack} 1.2s ease`,
            }}
          >
            {costumeList.map((title) => (
              <Button
                key={title}
                onClick={() => setWord(title)}
                variant="outlined"
                sx={{
                  borderRadius: 12,
                  bgcolor: "#FDFDFD",
                  borderColor: "primary.main",
                  color: "primary.main",
                  fontSize: { xs: 12, sm: 14, md: 16, lg: 18, xl: 20 },
                  fontWeight: 800,
                }}
              >
                {title}
              </Button>
            ))}
          </Stack>
          ) : null}

          {showImagePreview ? (
            <Stack
              key={`preview-${query}`}
              sx={{
                width: { xs: "98%", md: "96%" },
                mx: "auto",
                flexDirection: "row",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "flex-start",
                gap: 1,
              }}
            >
              {filteredVideos.map((video, index) => (
                <Box
                  key={video._id}
                  onClick={() => router.push(`app/watch/${video._id}`)}
                  sx={{
                    width: "calc((100% - 24px) / 4)",
                    aspectRatio: "16 / 9",
                    flexShrink: 0,
                    bgcolor: "#FDFDFD",
                    boxShadow: 3,
                    borderRadius: 4,
                    overflow: "hidden",
                    cursor: "pointer",
                    animation: `${searchResultIn} 0.35s ease backwards`,
                    animationDelay: `${Math.min(index, 10) * 0.05}s`,
                  }}
                >
                  <Image
                    src={video.thumbnail}
                    alt={video.title}
                    width={160}
                    height={90}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                    }}
                  />
                </Box>
              ))}
            </Stack>
          ) : null}

          <Stack key={query} sx={{ gap: 1 }}>
            {showFullResults
              ? filteredVideos.map((video, index) => (
              <Stack
                key={video._id}
                onClick={() => router.push(`app/watch/${video._id}`)}
                sx={{
                  width: { xs: "98%", md: "96%" },
                  bgcolor: "#FDFDFD",
                  boxShadow: 3,
                  borderRadius: 5,
                  px: 0.6,
                  py: 0.6,
                  mx: "auto",
                  flexDirection: { xs: "column", sm: "row" },
                  direction: "ltr",
                  alignItems: { xs: "stretch", sm: "center" },
                  justifyContent: { xs: "center", sm: "flex-start" },
                  gap: 1.5,
                  overflow: "hidden",
                  cursor: "pointer",
                  animation: `${searchResultIn} 0.35s ease backwards`,
                  animationDelay: `${Math.min(index, 10) * 0.1}s`,
                  transition:
                    "box-shadow 0.2s ease-in-out, transform 0.2s ease-in-out",
                  "&:hover": {
                    transform: "translateY(-3px)",
                    boxShadow: 5,
                  },
                }}
              >
                <Box
                  sx={{
                    width: { xs: "100%", sm: "auto" },
                    height: { xs: "auto", sm: 84 },
                    aspectRatio: "16 / 9",
                    flexShrink: 0,
                    borderRadius: 4,
                    overflow: "hidden",
                  }}
                >
                  <Image
                    src={video.thumbnail}
                    alt={video.title}
                    width={160}
                    height={90}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                    }}
                  />
                </Box>
                <Stack
                  sx={{
                    flex: { xs: "none", sm: 1 },
                    minWidth: 0,
                    width: { xs: "100%", sm: "auto" },
                    maxWidth: "100%",
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: { xs: 13, sm: 16, md: 18, lg: 20, xl: 22 },
                      textAlign: "left",
                      fontWeight: 700,
                      textOverflow: "ellipsis",
                      overflow: "hidden",
                      whiteSpace: "nowrap",
                      maxWidth: "100%",
                    }}
                  >
                    {video.title}
                  </Typography>
                  <Stack
                    sx={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: { xs: "center", sm: "flex-start" },
                      gap: 1.5,
                    }}
                  >
                    {STATS.map((stat) =>
                      stat.kind === "view" ? (
                        <SearchViewStat
                          key={stat.kind}
                          videoId={video._id}
                          stat={stat}
                          count={videoStatCount(video, stat.kind)}
                        />
                      ) : (
                        <SearchReactionStat
                          key={stat.kind}
                          videoId={video._id}
                          stat={stat}
                          count={videoStatCount(video, stat.kind)}
                        />
                      )
                    )}
                  </Stack>
                </Stack>
              </Stack>
            ))
              : null}
          </Stack>
        </Stack>
      </Box>
    </Dialog>
  );
};
export default SearchLayout;
