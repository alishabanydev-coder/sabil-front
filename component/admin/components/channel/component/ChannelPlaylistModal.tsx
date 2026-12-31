import {
  Box,
  Button,
  Checkbox,
  Chip,
  Divider,
  FormControlLabel,
  IconButton,
  Modal,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { channelModalStyle } from "./channelModalStyle";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import Image from "next/image";

type ChannelPlaylistModalProps = {
  open: boolean;
  handleClose: () => void;
};

const ChannelPlaylistModal = ({
  open,
  handleClose,
}: ChannelPlaylistModalProps) => {
  return (
    <Modal
      open={open}
      onClose={handleClose}
      aria-labelledby="modal-modal-title"
      aria-describedby="modal-modal-description"
    >
      <Box
        sx={{
          ...channelModalStyle,
          pt: 0,
          pb: 2,
          px: 0,
          width: 840,
          height: "90vh",
          overflowY: "auto",
        }}
      >
        <Stack
          sx={{ height: "calc(100% - 48px)", flexDirection: "row", gap: 1 }}
        >
          {/* this is where the videos of the playlist will be displayed */}
          <Stack
            sx={{
              width: "60%",
              height: "100%",
            }}
          >
            <Box
              sx={{
                border: "1px solid",
                borderColor: "divider",
                my: 1,
                ml: 1,
                width: "100%",
                height: "100%",
                borderRadius: 2,
                boxShadow: "inset 0 0 10px 0 rgba(0, 0, 0, 0.3)",
                px: 1,
                py: 1,
                gap: 1,
              }}
            >
              {/* video Card there i dispaly and manage videos */}
              <Stack
                sx={{
                  flexDirection: "row",
                  position: "relative",
                  width: "100%",
                  height: 64,
                  alignItems: "center",
                }}
              >
                <Stack
                  sx={{
                    flexDirection: "row",
                    width: "calc(100% - 42px)",
                    "& img": {
                      objectFit: "cover",
                      height: "100%",
                      aspectRatio: "16/9",
                      borderRadius: 2,
                    },
                  }}
                >
                  <Image
                    src="/news2.webp"
                    alt="video-poster"
                    width={100}
                    height={100}
                    sizes="200"
                  />
                  <Stack
                    sx={{
                      ml: 1,
                      justifyContent: "space-between",
                      gap: 0.6,
                      width: "100%",
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 16,
                        fontWeight: 600,
                        width: "70%",
                        textOverflow: "ellipsis",
                        overflow: "hidden",
                        whiteSpace: "nowrap",
                      }}
                    >
                      Video Name
                    </Typography>
                    <Stack direction="row" sx={{ gap: 1 }}>
                      <Chip
                        label={"10 like"}
                        sx={{
                          color: "#6C32C9",
                          fontSize: 12,
                          fontWeight: 700,
                          height: 25,
                        }}
                      />
                      <Chip
                        label={"50 view"}
                        sx={{
                          color: "#6C32C9",
                          fontSize: 12,
                          fontWeight: 700,
                          height: 25,
                        }}
                      />
                      <Chip
                        label={"100 save"}
                        sx={{
                          color: "#6C32C9",
                          fontSize: 12,
                          fontWeight: 700,
                          height: 25,
                        }}
                      />
                    </Stack>
                  </Stack>
                </Stack>

                <Stack sx={{ justifySelf: "flex-end" }}>
                  <IconButton>
                    {/* {visible ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />} this make the the videos not appear in the playlist  */}
                    <VisibilityOutlinedIcon />
                  </IconButton>
                </Stack>
              </Stack>
            </Box>
          </Stack>

          {/* this is where the settings for the playlist will be displayed */}
          <Stack
            sx={{
              width: "40%",
              height: "100%",
              pt: 2.5,
              pb: 1,
              px: 2,
              gap: 2,
            }}
          >
            <TextField
              id="filled-basic"
              label="Playlist Name"
              variant="filled"
              fullWidth
            />

            <FormControlLabel
              control={<Checkbox defaultChecked />}
              label="Automatically Update Playlist"
            />

            <FormControlLabel
              control={<Checkbox defaultChecked />}
              label="Automatically Add Videos to Playlist"
            />

            <FormControlLabel
              control={
                <Checkbox
                  defaultChecked
                  icon={<VisibilityOutlinedIcon />}
                  checkedIcon={<VisibilityOffOutlinedIcon />}
                />
              }
              label="Don't show playlist in channel"
            />

            <Divider flexItem />

            {/* dont touch these two buttons i will later add the mechanizim to add teasers and clips to the playlist */}
            <Button variant="contained" color="primary" fullWidth disabled>
              Add Teasers{" "}
            </Button>
            <Button variant="contained" color="primary" fullWidth disabled>
              Add Clips{" "}
            </Button>
          </Stack>
        </Stack>

        <Stack
          sx={{
            flexDirection: "row",
            height: 48,
            px: 3,
            gap: 2,
            pt: 1,
            borderTop: "1px solid",
            borderColor: "primary.main",
          }}
        >
          <Button variant="contained" color="primary" fullWidth>
            Submit
          </Button>
          <Button variant="outlined" color="secondary">
            Cancel
          </Button>
        </Stack>
      </Box>
    </Modal>
  );
};

export default ChannelPlaylistModal;
