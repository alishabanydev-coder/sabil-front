"use client";

import {
  Box,
  Stack,
  Typography,
  IconButton,
  Dialog,
  Fade,
  InputAdornment,
  OutlinedInput,
  Button,
} from "@mui/material";
import Image from "next/image";
import CloseIcon from "@mui/icons-material/Close";
import MicRoundedIcon from "@mui/icons-material/MicRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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

const SearchLayout = ({ isOpen, closeFn, allVideos }: SearchLayoutProps) => {
  const router = useRouter();
  const [word, setWord] = useState<string>("");
  const [listening, setListening] = useState(false);

  const closeSearchModal = () => {
    setWord("");
    setListening(false);
    closeFn();
  };

  const handleWordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setWord(event.target.value);
  };

  const query = word.trim().toLowerCase();
  const filteredVideos = useMemo(() => {
    const queryWords = query.split(/\s+/).filter(Boolean);
    if (queryWords.length === 0) {
      return [];
    }

    return allVideos
      .filter((video) => {
        const title = video.title.toLowerCase();
        return queryWords.some((part) => title.includes(part));
      })
      .sort((left, right) => {
        const leftRank = searchRank(left.title, queryWords);
        const rightRank = searchRank(right.title, queryWords);
        return leftRank.tier - rightRank.tier || rightRank.hits - leftRank.hits;
      });
  }, [allVideos, query]);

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
            minHeight: filteredVideos.length === 0 ? "auto" : "100%",
            mx: "auto",
            my: filteredVideos.length === 0 ? "auto" : 0,
            pt: filteredVideos.length === 0 ? 0 : 5,
            gap: 1,
            flexShrink: 0,
          }}
        >
          <OutlinedInput
            id="outlined-basic"
            value={word}
            onChange={handleWordChange}
            placeholder="Search..."
            sx={{
              position: "sticky",
              top:
                filteredVideos.length === 0
                  ? {
                      xs: "calc(50% - 100px)",
                      sm: "calc(50% - 100px)",
                      md: "calc(50% - 84px)",
                      lg: "calc(50% - 72px)",
                    }
                  : 10,
              transition: "top .3s ease",
              zIndex: 1,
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
              <InputAdornment position="end">
                <IconButton
                  aria-label={listening ? "stop listening" : "search by voice"}
                  onClick={() => setListening((on) => !on)}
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
                        color: "primary.main",
                        fontSize: { xs: 24, sm: 30, md: 32, lg: 36, xl: 40 },
                      }}
                    />
                  )}
                </IconButton>
              </InputAdornment>
            }
          />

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

          <Stack key={query} sx={{ gap: 1 }}>
            {filteredVideos.map((video, index) => (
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
            ))}
          </Stack>
        </Stack>
      </Box>
    </Dialog>
  );
};
export default SearchLayout;
