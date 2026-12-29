import { Box, Stack, IconButton, Typography } from "@mui/material";
import Image from "next/image";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import PhoneIphoneRoundedIcon from "@mui/icons-material/PhoneIphoneRounded";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import { headers } from "next/headers";
import { AppButton } from "@/component/ui/AppButton";
import { SITE_URL } from "@/lib/site";

const APK_PATH = "/downloads/sabeel-kids.apk";
const APK_HREF = `${SITE_URL}${APK_PATH}`;
const WEB_APP_PATH = "/app";

function androidAppIntent() {
  const fallback = `${SITE_URL}${WEB_APP_PATH}`;
  return `intent://open#Intent;scheme=sabeelkids;package=com.sabeelkids.app;S.browser_fallback_url=${encodeURIComponent(
    fallback
  )};end`;
}

const DownloadPage = async () => {
  const userAgent = (await headers()).get("user-agent") ?? "";
  const openAppHref = /Android/i.test(userAgent)
    ? androidAppIntent()
    : WEB_APP_PATH;
  return (
    <Box sx={{ direction: "ltr" }}>
      <Stack
        sx={{
          position: "relative",
          flexDirection: "row",
          mt: 1.5,
          mx: { xs: 3, sm: 4.5, lg: 7, xl: 8.5 },
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Stack
          sx={{
            mt: { xs: 0.5, sm: 0.8, md: 1, lg: 1.4, xl: 1.6 },
            "& .logo": {
              zIndex: 115,
              width: { xs: 64, sm: 78, md: 100, lg: 120, xl: 130 },
              height: { xs: 56, sm: 72, md: 95, lg: 110, xl: 120 },
              cursor: "pointer",
              transition: "all 0.3s ease",
              "&:hover": {
                transform: "scale(1.05) rotate(-5deg)",
              },
            },
          }}
        >
          <Image
            aria-label="logo"
            className="logo"
            src="/icon-512.webp"
            alt="Sabeel Kids logo"
            width={100}
            height={100}
            sizes="(max-width: 600px) 90px, (max-width: 900px) 140px, 165px"
          />
        </Stack>

        <Stack
          sx={{
            flexDirection: "row",
            gap: { xs: 0.5, sm: 0.8, md: 1, lg: 1.2 },
          }}
        >
          <IconButton
            component="a"
            href={APK_HREF}
            download
            aria-label="download app"
            sx={{
              width: { xs: 32, sm: 36, md: 45, lg: 64 },
              height: { xs: 32, sm: 36, md: 45, lg: 64 },
              p: 0,
              color: "#fff",
              bgcolor: "secondary.main",
              border: "1px solid",
              borderColor: "#fff",
              boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.4)",
              transition: "all 0.3s ease",
              "& svg": {
                fontSize: { xs: 24, sm: 28, md: 30, lg: 40 },
              },
              "&:hover": {
                bgcolor: "secondary.main",
                borderColor: "#fff",
                transform: "translateY(-1px)",
                boxShadow:
                  "0 4px 8px rgba(0, 0, 0, 0.2), " +
                  "2px 2px 4px 0 rgba(0, 0, 0, 0.3), " +
                  "-2px -2px 4px 0 rgba(0, 0, 0, 0.2), " +
                  "inset -4px -4px 6px 0 rgba(255, 255, 255, 0), " +
                  "inset 4px 4px 6px 0 rgba(0, 0, 0, 0.3)",
              },
            }}
          >
            <DownloadRoundedIcon />
          </IconButton>

          <IconButton
            component="a"
            href={openAppHref}
            aria-label="open app"
            sx={{
              width: { xs: 32, sm: 36, md: 45, lg: 64 },
              height: { xs: 32, sm: 36, md: 45, lg: 64 },
              p: 0,
              color: "#fff",
              bgcolor: "secondary.main",
              border: "1px solid",
              borderColor: "#fff",
              boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.4)",
              transition: "all 0.3s ease",
              "& svg": {
                fontSize: { xs: 24, sm: 28, md: 30, lg: 40 },
              },
              "&:hover": {
                bgcolor: "secondary.main",
                borderColor: "#fff",
                transform: "translateY(-1px)",
                boxShadow:
                  "0 4px 8px rgba(0, 0, 0, 0.2), " +
                  "2px 2px 4px 0 rgba(0, 0, 0, 0.3), " +
                  "-2px -2px 4px 0 rgba(0, 0, 0, 0.2), " +
                  "inset -4px -4px 6px 0 rgba(255, 255, 255, 0), " +
                  "inset 4px 4px 6px 0 rgba(0, 0, 0, 0.3)",
              },
            }}
          >
            <PhoneIphoneRoundedIcon />
          </IconButton>

          <IconButton
            component="a"
            href={SITE_URL}
            aria-label="home"
            sx={{
              width: { xs: 32, sm: 36, md: 45, lg: 64 },
              height: { xs: 32, sm: 36, md: 45, lg: 64 },
              p: 0,
              color: "#fff",
              bgcolor: "secondary.main",
              border: "1px solid",
              borderColor: "#fff",
              boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.4)",
              transition: "all 0.3s ease",
              "& svg": {
                fontSize: { xs: 24, sm: 28, md: 30, lg: 40 },
              },
              "&:hover": {
                bgcolor: "secondary.main",
                borderColor: "#fff",
                transform: "translateY(-1px)",
                boxShadow:
                  "0 4px 8px rgba(0, 0, 0, 0.2), " +
                  "2px 2px 4px 0 rgba(0, 0, 0, 0.3), " +
                  "-2px -2px 4px 0 rgba(0, 0, 0, 0.2), " +
                  "inset -4px -4px 6px 0 rgba(255, 255, 255, 0), " +
                  "inset 4px 4px 6px 0 rgba(0, 0, 0, 0.3)",
              },
            }}
          >
            <HomeRoundedIcon />
          </IconButton>
        </Stack>
      </Stack>

      <main>
        <Stack
          sx={{
            mt: { xs: 1.5, sm: 2, md: 3, lg: 4.5, xl: 5 },
            width: "80%",
            mx: "auto",
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: 22, sm: 30, md: 35, lg: 40, xl: 45 },
              fontWeight: 900,
              color: "primary.main",
            }}
          >
            Download Sabeel Kids Appliction
          </Typography>

          <Typography
            sx={{
              fontSize: { xs: 13, sm: 15, md: 18, lg: 20, xl: 22 },
              fontWeight: 600,
              color: "text.secondary",
            }}
          >
            here you can find and download the latest version of Sabeel Kids!
          </Typography>
        </Stack>

        <Stack
          sx={{
            width: "100%",
            justifyContent: "center",
            alignItems: "center",
            mt: { xs: 1, sm: 2, md: 3, lg: 3.5, xl: 4 },
            gap: { xs: 0.5, sm: 0.8, md: 1, lg: 1.1 },
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: 14, sm: 18, md: 20, lg: 22, xl: 24 },
              fontWeight: 700,
            }}
          >
            Sabeel Kids for Android
          </Typography>
          <AppButton
            component="a"
            href={APK_HREF}
            tone="primary"
            sx={{
              py: { xs: 0.6, sm: 0.8, md: 1, lg: 1.1, xl: 1.2 },
              width: { xs: 200, sm: 240, md: 280, lg: 340, xl: 350 },
              gap: { xs: 0.5, sm: 0.7, md: 1, lg: 1.2 },
              "& svg": {
                fontSize: { xs: 18, sm: 24, md: 28, lg: 32 },
              },
            }}
          >
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: { xs: 14, sm: 16, md: 18, lg: 20, xl: 22 },
              }}
            >
              Direct link
            </Typography>

            <DownloadRoundedIcon />
          </AppButton>

          <Stack
            sx={{
              mt: { xs: 1.5, sm: 2, md: 2.5, lg: 3, xl: 3.2 },
              position: "relative",
              width: { xs: "80%", sm: "70%", md: "75%", lg: "60%" },
              aspectRatio: "1280 / 580",
              border: "2px solid",
              borderColor: "secondary.main",
              borderRadius: 3,
              overflow: "hidden",
              boxShadow: 8,
            }}
          >
            <Image
              src="/app-image.jpg"
              alt="screen-shot-of-app"
              fill
              sizes="100vw"
              style={{ objectFit: "contain", rotate: "3deg", scale: 1.12 }}
            />
            <Box
              aria-hidden
              sx={{
                position: "absolute",
                inset: 0,
                zIndex: 1,
                pointerEvents: "none",
                background:
                  "linear-gradient(to top, transparent 50%, #fafafa 100%)",
              }}
            />
          </Stack>
        </Stack>

        <Stack
          sx={{
            width: { xs: "80%", sm: "70%", md: "75%", lg: "60%" },
            maxWidth: 720,
            mx: "auto",
            mt: { xs: 3, sm: 4, md: 5 },
            mb: { xs: 4, sm: 5 },
            alignItems: "stretch",
            textAlign: "start",
            gap: 1.5,
          }}
        >
          <Typography
            component="h2"
            sx={{
              width: "100%",
              textAlign: "start",
              fontSize: { xs: 18, sm: 22, md: 28, lg: 32, xl: 35 },
              fontWeight: 800,
              color: "primary.main",
            }}
          >
            What&apos;s new with Sabeel Kids app:
          </Typography>

          <Box
            component="ul"
            sx={{
              m: 0,
              p: 0,
              width: "100%",
              listStyle: "none",
              display: "grid",
              gap: { xs: 0.8, sm: 1 },
            }}
          >
            {[
              "Card design changed for the app",
              "Player controls changed for the app",
              "Rail player controls changed for the app",
              "UI/UX changed for the app",
              "Added sorting functionality to the app",
              "Added like, save, view, and history functionality to the app",
              "Added toolbar to the app",
              "Added search functionality to the app",
              "Speech recognition in search",
              "Minor bug fixes",
            ].map((note) => (
              <Typography
                key={note}
                component="li"
                sx={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 1.25,
                  fontSize: { xs: 14, sm: 16, md: 18 },
                  fontWeight: 600,
                  color: "text.secondary",
                  lineHeight: 1.4,
                  "&::before": {
                    content: '""',
                    flexShrink: 0,
                    width: 8,
                    height: 8,
                    mt: "0.45em",
                    borderRadius: "50%",
                    bgcolor: "secondary.main",
                  },
                }}
              >
                {note}
              </Typography>
            ))}
          </Box>
        </Stack>
      </main>
    </Box>
  );
};

export default DownloadPage;
