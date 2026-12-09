import {
  alpha,
  Box,
  Button,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import HistoryIcon from "@mui/icons-material/History";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import WidgetsRoundedIcon from "@mui/icons-material/WidgetsRounded";
import { CatalogueSort } from "../AppCataloguePage";

function SortTabLabel({ children }: { children: string }) {
  return (
    <Box component="span" sx={{ position: "relative", zIndex: 2 }}>
      {children}
    </Box>
  );
}

const EditHeader = ({
  openToolbar,
  sort,
  isHome,
  setSort,
}: {
  openToolbar: () => void;
  sort: "latest" | "popular" | "oldest";
  setSort: (sort: "latest" | "popular" | "oldest") => void;
  isHome: boolean;
}) => {
  return (
    <Stack
      sx={{
        position: { xs: "sticky", sm: "relative" },
        top: { xs: -24, sm: "auto" },
        zIndex: { xs: 1000, sm: "auto" },
        width: { xs: "92%", sm: "90%", md: "80%" },
        flexDirection: "row",
        mt: isHome ? { xs: 0, sm: 3, md: 5 } : { xs: 0, sm: 0, md: 0 },
        mb: 1,
        mx: "auto",
        gap: { xs: 1, sm: 2, md: 3 },
        alignItems: "center",
        "& .edit-header-icon": {
          display: { xs: "none", sm: "block" },
          width: { xs: 24, sm: 28, md: 35 },
          height: { xs: 48, sm: 56, md: 64 },
        },
      }}
    >
      <svg
        className="edit-header-icon"
        xmlns="http://www.w3.org/2000/svg"
        width="35"
        height="64"
        viewBox="0 0 24 48"
        fill="none"
        aria-hidden="true"
      >
        <g stroke="#FFC31B" strokeWidth="6.5" strokeLinecap="round">
          <line x1="11" y1="4" x2="19" y2="9" />
          <line x1="5" y1="23" x2="16.5" y2="23" />
          <line x1="11" y1="42" x2="19" y2="36.5" />
        </g>
      </svg>
      <Stack
        sx={{
          width: "100%",
          flexDirection: "row",
          boxShadow: 4,
          borderRadius: 10,
          justifyContent: "space-between",
          alignItems: "center",
          overflow: "visible",
          bgcolor: "#fff",
          px: { xs: 0.5, sm: 2, md: 3 },
          pt: { xs: 0.5, sm: 1 },
          pb: { xs: 0.5, sm: 0.75 },
        }}
      >
        <Tabs
          value={sort}
          onChange={(_event, value: CatalogueSort) => setSort(value)}
          sx={{
            "--tab-track-pad": "6px",
            "--tab-track-border": "2px",
            minHeight: 0,
            overflow: "visible",
            "&& .MuiTabs-scroller": {
              overflowX: "visible !important",
              overflowY: "visible !important",
            },
            "& .MuiTabs-list": {
              gap: { xs: 0.5, sm: 1 },
              position: "relative",
              bgcolor: "#eee",
              borderStyle: "solid",
              borderWidth: "var(--tab-track-border)",
              borderColor: "#D4CFE6",
              borderRadius: 8,
              p: "var(--tab-track-pad)",
            },
            "&& .MuiTabs-indicator": {
              top: "calc(var(--tab-track-border) + var(--tab-track-pad))",
              bottom: "auto",
              height:
                "calc(100% - 2 * (var(--tab-track-border) + var(--tab-track-pad)))",
              zIndex: 1,
              borderRadius: 999,
              backgroundColor: "primary.main",
              pointerEvents: "none",
              willChange: "left, width",
              transition:
                "left 560ms cubic-bezier(0.22, 1, 0.36, 1), width 560ms cubic-bezier(0.22, 1, 0.36, 1)",
              "&::after": {
                content: '""',
                position: "absolute",
                left: "50%",
                bottom: { xs: -7, sm: -8, md: -12 },
                width: { xs: 20, sm: 24, md: 36 },
                height: { xs: 8, sm: 10, md: 15 },
                backgroundColor: "primary.main",
                transform: "translateX(-50%)",
                clipPath: "polygon(8% 0, 92% 0, 50% 100%)",
              },
            },
            "& .MuiTab-root": {
              minHeight: 30,
              minWidth: 0,
              boxShadow: 3,
              px: { xs: 0.8, sm: 1, md: 2 },
              py: { xs: 0.5, sm: 0.8, md: 1 },
              borderRadius: 999,
              textTransform: "none",
              fontWeight: 800,
              fontSize: { xs: 14, sm: 16, md: 18, lg: 20, xl: 22 },
              color: "primary.main",
              bgcolor: "transparent",
              gap: 0.75,
              overflow: "visible",
              transition: "color 300ms ease",
              "&::before": {
                content: '""',
                position: "absolute",
                inset: 0,
                borderRadius: 999,
                bgcolor: "#fff",
                zIndex: 0,
                pointerEvents: "none",
              },
              "&.Mui-selected": {
                color: "#fff",
                transitionDelay: "340ms",
                "& svg": {
                  // color: "warning.main",
                  color: "#FFC31B",
                },
              },
            },
            "&& .MuiTab-icon": {
              position: "relative",
              zIndex: 2,
              fontSize: { xs: 18, sm: 20, md: 22, lg: 30, xl: 32 },
              // color: "#FFC31B",
              color: "secondary.main",
              margin: 0,
            },
          }}
        >
          <Tab
            disableRipple
            value="latest"
            label={<SortTabLabel>Latest</SortTabLabel>}
            icon={<HistoryIcon />}
            iconPosition="start"
          />
          <Tab
            disableRipple
            value="popular"
            label={<SortTabLabel>Popular</SortTabLabel>}
            icon={<StarRoundedIcon />}
            iconPosition="start"
          />
          <Tab
            disableRipple
            value="oldest"
            label={<SortTabLabel>Oldest</SortTabLabel>}
            icon={<CalendarMonthRoundedIcon />}
            iconPosition="start"
          />
        </Tabs>
        <Stack>
          <Button
            variant="contained"
            aria-label="Toolbar"
            startIcon={<WidgetsRoundedIcon />}
            onClick={openToolbar}
            sx={{
              px: { xs: 0.8, sm: 2, md: 3 },
              mr: { xs: 0.5, sm: 0 },
              py: 0.8,
              borderRadius: 10,
              minWidth: 0,
              gap: { xs: 0, sm: 0.5 },
              bgcolor: "primary.main",
              boxShadow: (theme) =>
                `0 6px 8px -1px ${alpha(theme.palette.primary.main, 0.6)}`,
              "& .MuiButton-startIcon": {
                m: 0,
                mr: { xs: 0, sm: 0.5 },
              },
              "& p": {
                display: { xs: "none", sm: "block" },
                fontSize: { sm: 16, md: 20, lg: 22, xl: 24 },
                fontWeight: 800,
                textTransform: "none",
                color: "#fff",
              },
              "& svg": {
                color: "#FFC31B",
                width: { xs: 25, sm: 21, md: 22, lg: 28, xl: 30 },
                height: { xs: 25, sm: 21, md: 22, lg: 28, xl: 30 },
                transition: "transform 300ms ease-out",
              },
              "&:hover": {
                bgcolor: "primary.dark",
                "& svg": {
                  transform: "rotate(90deg)",
                },
              },
            }}
          >
            <Typography component="p">Filter</Typography>
          </Button>
        </Stack>
      </Stack>
      <svg
        className="edit-header-icon"
        xmlns="http://www.w3.org/2000/svg"
        width="35"
        height="64"
        viewBox="0 0 24 48"
        fill="none"
        aria-hidden="true"
      >
        <g stroke="#FFC31B" strokeWidth="6.5" strokeLinecap="round">
          <line x1="13" y1="4" x2="5" y2="9" />
          <line x1="19" y1="23" x2="7.5" y2="23" />
          <line x1="13" y1="42" x2="5" y2="36.5" />
        </g>
      </svg>
    </Stack>
  );
};

export default EditHeader;
