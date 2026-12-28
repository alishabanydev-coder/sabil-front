import { AppButton } from "@/component/ui/AppButton";
import { useNativeApp } from "@/lib/capacitor/nativeApp";
import { Box, Modal, Slide, Typography } from "@mui/material";

const BUBBLE_DURATION = ".8s";
const BUBBLE_COLOR = "#5c0c97";
const RING_COLOR = "#ff4c63";

const dot = `radial-gradient(circle closest-side, ${BUBBLE_COLOR} 96%, transparent 100%)`;
const ring = `radial-gradient(circle closest-side, transparent 62%, ${RING_COLOR} 66%, ${RING_COLOR} 96%, transparent 100%)`;

type Bubble = {
  size: number;
  ring?: boolean;
  from: string;
  mid: string;
  to: string;
};

const bubbleLayer = (name: string, bubbles: Bubble[]) => {
  const sizes = bubbles.map(({ size }) => `${size}px ${size}px`).join(", ");
  const positions = (key: "from" | "mid" | "to") =>
    bubbles.map((bubble) => bubble[key]).join(", ");

  return {
    layer: {
      backgroundImage: bubbles
        .map((bubble) => (bubble.ring ? ring : dot))
        .join(", "),
      backgroundSize: sizes,
      backgroundPosition: positions("from"),
      animation: `${name} ${BUBBLE_DURATION} ease-out both`,
    },
    keyframes: {
      [`@keyframes ${name}`]: {
        "0%": { backgroundPosition: positions("from"), backgroundSize: sizes },
        "55%": { backgroundPosition: positions("mid"), backgroundSize: sizes },
        "100%": {
          backgroundPosition: positions("to"),
          backgroundSize: bubbles.map(() => "0px 0px").join(", "),
        },
      },
    },
  };
};

const topBubbles = bubbleLayer("greentopBubbles", [
  { size: 14, from: "8% 66%", mid: "2% 52%", to: "0% 44%" },
  { size: 26, ring: true, from: "16% 68%", mid: "8% 18%", to: "6% 8%" },
  { size: 18, from: "24% 66%", mid: "18% 34%", to: "16% 24%" },
  { size: 22, from: "32% 68%", mid: "28% 8%", to: "27% 0%" },
  { size: 24, ring: true, from: "40% 66%", mid: "38% 28%", to: "38% 18%" },
  { size: 12, from: "48% 68%", mid: "46% 44%", to: "45% 36%" },
  { size: 20, from: "58% 66%", mid: "60% 36%", to: "62% 26%" },
  { size: 14, from: "68% 68%", mid: "74% 16%", to: "78% 8%" },
  { size: 22, from: "80% 66%", mid: "92% 30%", to: "96% 20%" },
]);

const bottomBubbles = bubbleLayer("greenbottomBubbles", [
  { size: 18, from: "10% 34%", mid: "2% 78%", to: "0% 90%" },
  { size: 24, from: "26% 32%", mid: "20% 80%", to: "18% 92%" },
  { size: 24, ring: true, from: "42% 34%", mid: "42% 62%", to: "42% 74%" },
  { size: 22, from: "56% 32%", mid: "58% 92%", to: "60% 100%" },
  { size: 16, from: "68% 34%", mid: "74% 70%", to: "76% 82%" },
  { size: 22, from: "78% 32%", mid: "92% 62%", to: "96% 72%" },
  { size: 20, from: "86% 34%", mid: "100% 40%", to: "100% 46%" },
]);

// Capacitor runs in landscape, where there is little room above and below
// the modal, so the bubbles burst out toward the sides instead.
const fromCenter = (offset: number) =>
  `clamp(0px, calc(50% + ${offset}px), 100%)`;

const sideBubble = (
  direction: -1 | 1,
  size: number,
  [x1, y1, x2, y2, x3, y3]: number[],
  isRing = false
): Bubble => ({
  size,
  ring: isRing,
  from: `${fromCenter(direction * x1)} ${fromCenter(y1)}`,
  mid: `${fromCenter(direction * x2)} ${fromCenter(y2)}`,
  to: `${fromCenter(direction * x3)} ${fromCenter(y3)}`,
});

const leftBubbles = bubbleLayer("leftBubbles", [
  sideBubble(-1, 18, [214, -104, 285, -132, 320, -146]),
  sideBubble(-1, 28, [218, -66, 315, -84, 360, -96], true),
  sideBubble(-1, 14, [212, -26, 268, -34, 300, -40]),
  sideBubble(-1, 22, [216, 14, 320, 16, 370, 18]),
  sideBubble(-1, 16, [212, 54, 272, 66, 305, 74]),
  sideBubble(-1, 26, [218, 94, 305, 112, 350, 124], true),
  sideBubble(-1, 20, [150, -140, 195, -152, 225, -160]),
  sideBubble(-1, 18, [120, 140, 165, 152, 195, 160]),
]);

const rightBubbles = bubbleLayer("rightBubbles", [
  sideBubble(1, 24, [216, -96, 310, -118, 355, -132], true),
  sideBubble(1, 14, [212, -54, 270, -70, 300, -80]),
  sideBubble(1, 22, [216, -14, 300, -18, 345, -22]),
  sideBubble(1, 28, [218, 28, 320, 40, 365, 48], true),
  sideBubble(1, 16, [212, 70, 280, 82, 315, 90]),
  sideBubble(1, 20, [214, 108, 290, 132, 330, 146]),
  sideBubble(1, 16, [110, -140, 150, -152, 180, -160]),
  sideBubble(1, 22, [160, 140, 205, 152, 235, 160]),
]);

const bubbleBase = {
  position: "absolute",
  content: '""',
  left: "50%",
  zIndex: -1000,
  backgroundRepeat: "no-repeat",
  pointerEvents: "none",
};

const style = {
  display: "flex",
  flexDirection: "column",
  alignItems: "start",
  justifyContent: "center",
  position: "relative",
  zIndex: 0,
  width: 400,
  bgcolor: "background.paper",
  borderWidth: 2,
  borderStyle: "solid",
  borderColor: "secondary.main",
  borderRadius: 3,
  boxShadow: 24,
  textAlign: "start",
  p: 2,
  gap: 2,
  direction: "ltr",
};

const desktopBubbleStyle = {
  "&:before, &:after": {
    ...bubbleBase,
    width: "150%",
    height: "100%",
    transform: "translateX(-50%)",
  },
  "&:before": { top: "-70%", ...topBubbles.layer },
  "&:after": { bottom: "-70%", ...bottomBubbles.layer },
  ...topBubbles.keyframes,
  ...bottomBubbles.keyframes,
};

const nativeBubbleStyle = {
  "&:before, &:after": {
    ...bubbleBase,
    top: "50%",
    width: "calc(100vw - 16px)",
    height: "calc(100vh - 16px)",
    transform: "translate(-50%, -50%)",
  },
  "&:before": leftBubbles.layer,
  "&:after": rightBubbles.layer,
  ...leftBubbles.keyframes,
  ...rightBubbles.keyframes,
};

const UpdateModal = ({
  openUpdateModal,
  setOpenUpdateModal,
}: {
  openUpdateModal: boolean;
  setOpenUpdateModal: (open: boolean) => void;
}) => {
  const isNative = useNativeApp();

  const openDownloadPage = () => {
    const downloadUrl = new URL("/download", window.location.origin);

    if (!isNative) {
      window.location.assign(downloadUrl.href);
      return;
    }

    // The app WebView keeps same-host pages inside the app, so hand the
    // download page to the phone's browser instead.
    const scheme = downloadUrl.protocol.replace(":", "");
    window.location.href = `intent://${downloadUrl.host}${downloadUrl.pathname}#Intent;scheme=${scheme};action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;S.browser_fallback_url=${encodeURIComponent(
      downloadUrl.href
    )};end`;
  };

  return (
    <Modal
      open={openUpdateModal}
      onClose={() => setOpenUpdateModal(false)}
      component={Box}
      aria-labelledby="update-modal-title"
      closeAfterTransition
      sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}
    >
      <Slide direction="up" in={openUpdateModal} timeout={400}>
        <Box
          className={"modal-wraper"}
          sx={[style, isNative ? nativeBubbleStyle : desktopBubbleStyle]}
        >
          <Typography
            sx={{
              width: "96%",
              mx: "auto",
              fontSize: { xs: 16, sm: 21, md: 24 },
              fontWeight: 800,
              color: "text.primary",
              lineHeight: 1.5,
              letterSpacing: 0.5,
            }}
          >
            New Update is Available!
          </Typography>
          <Typography
            sx={{
              width: "96%",
              mx: "auto",
              fontSize: { xs: 12, sm: 15, md: 16 },
              fontWeight: 600,
              color: "text.secondary",
              lineHeight: 1.5,
              letterSpacing: 0.5,
            }}
          >
            Please update to the latest version to continue using the app.
          </Typography>

          <AppButton
            onClick={openDownloadPage}
            sx={{
              borderWidth: 3,
            }}
            fullWidth
          >
            <Typography
              sx={{
                fontSize: { xs: 16, sm: 18, md: 22 },
                fontWeight: 800,
                color: "warning.main",
              }}
            >
              Update
            </Typography>
          </AppButton>

          <AppButton
            tone="white"
            onClick={() => setOpenUpdateModal(false)}
            sx={{
              borderWidth: { xs: 1, sm: 3, md: 3 },
              borderColor: "primary.main",
            }}
            fullWidth
          >
            <Typography
              sx={{
                fontSize: { xs: 16, sm: 18, md: 22 },
                fontWeight: 800,
                color: "secondary.main",
              }}
            >
              Cancel
            </Typography>
          </AppButton>
        </Box>
      </Slide>
    </Modal>
  );
};

export default UpdateModal;
