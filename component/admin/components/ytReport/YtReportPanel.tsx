"use client";

import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  disconnectYtReportChannel,
  downloadYtReportExcel,
  fetchFreshYtReport,
  fetchYtReportChannels,
  startYtReportOAuth,
  syncYtReportToGoogleSheet,
  type YtReportChannelError,
  type YtReportChannelItem,
  type YtReportRow,
} from "../../services/ytReportsApi";
import {
  notifyAdminError,
  notifyAdminSuccess,
} from "../../snackbar/notifyAdmin";

type YtReportPanelProps = {
  role: "author" | "accountant";
};

function formatDurationMmSs(seconds: number) {
  const totalSeconds = Math.max(0, Math.round(Number(seconds) || 0));
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return hrs > 0
    ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}`
    : `${pad(mins)}:${pad(secs)}`;
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

type MonthOption = {
  key: string;
  label: string;
  startDate: string;
  endDate: string;
  fullMonthEndDate: string;
  isCurrentMonth: boolean;
};

type FullMonthValidation = {
  isFullMonth: boolean;
  isCompletedFullMonth: boolean;
  key: string;
  label: string;
  reason: string;
};

function getMonthDateRange(
  year: number,
  monthIndex0: number,
  isCurrentMonth = false
): MonthOption {
  const start = new Date(Date.UTC(year, monthIndex0, 1));
  const fullEnd = new Date(Date.UTC(year, monthIndex0 + 1, 0));
  const y = start.getUTCFullYear();
  const m = start.getUTCMonth();
  const fullMonthEndDate = fullEnd.toISOString().slice(0, 10);
  const todayUtc = new Date().toISOString().slice(0, 10);
  const baseLabel = `${MONTH_NAMES[m]} ${y}`;

  return {
    key: `${y}-${String(m + 1).padStart(2, "0")}`,
    label: isCurrentMonth ? `${baseLabel} (This Month)` : baseLabel,
    startDate: start.toISOString().slice(0, 10),
    endDate: isCurrentMonth ? todayUtc : fullMonthEndDate,
    fullMonthEndDate,
    isCurrentMonth,
  };
}

function buildMonthOptions(pastCompletedCount = 24): MonthOption[] {
  const now = new Date();
  const baseYear = now.getUTCFullYear();
  const baseMonth = now.getUTCMonth();
  const options: MonthOption[] = [
    getMonthDateRange(baseYear, baseMonth, true),
  ];

  for (let offset = 1; offset <= pastCompletedCount; offset++) {
    options.push(getMonthDateRange(baseYear, baseMonth - offset, false));
  }

  return options;
}

function validateFullMonthRange(
  startDate: string,
  endDate: string
): FullMonthValidation {
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  if (
    !datePattern.test(startDate) ||
    !datePattern.test(endDate) ||
    startDate > endDate
  ) {
    return {
      isFullMonth: false,
      isCompletedFullMonth: false,
      key: "",
      label: "",
      reason:
        "Select a complete calendar month (1st to last day) to enable Write to Google Sheet.",
    };
  }

  const [sy, sm, sd] = startDate.split("-").map(Number);
  const [ey, em, ed] = endDate.split("-").map(Number);

  const expectedStart = new Date(Date.UTC(sy, sm - 1, sd));
  const expectedEnd = new Date(Date.UTC(ey, em - 1, ed));
  const startValid =
    expectedStart.getUTCFullYear() === sy &&
    expectedStart.getUTCMonth() === sm - 1 &&
    expectedStart.getUTCDate() === sd;
  const endValid =
    expectedEnd.getUTCFullYear() === ey &&
    expectedEnd.getUTCMonth() === em - 1 &&
    expectedEnd.getUTCDate() === ed;

  if (!startValid || !endValid) {
    return {
      isFullMonth: false,
      isCompletedFullMonth: false,
      key: "",
      label: "",
      reason:
        "Select a valid complete calendar month to enable Write to Google Sheet.",
    };
  }

  const key = `${sy}-${String(sm).padStart(2, "0")}`;
  const label = `${MONTH_NAMES[sm - 1]} ${sy}`;
  const todayUtc = new Date().toISOString().slice(0, 10);
  const lastDayOfMonth = new Date(Date.UTC(sy, sm, 0)).getUTCDate();
  const isSameMonth = sy === ey && sm === em;
  const isSameMonthFullRange =
    isSameMonth && sd === 1 && ed === lastDayOfMonth;

  if (isSameMonth && sd === 1 && endDate === todayUtc && !isSameMonthFullRange) {
    return {
      isFullMonth: false,
      isCompletedFullMonth: false,
      key,
      label,
      reason: `${label} is not finished yet. Only completed full months can be written to Google Sheet.`,
    };
  }

  if (!isSameMonthFullRange) {
    return {
      isFullMonth: false,
      isCompletedFullMonth: false,
      key: "",
      label: "",
      reason:
        "Write to Google Sheet is disabled for partial or multi-month ranges. Select a complete month (1st to last day).",
    };
  }

  if (endDate >= todayUtc) {
    return {
      isFullMonth: true,
      isCompletedFullMonth: false,
      key,
      label,
      reason: `${label} is not finished yet. Only completed full months can be written to Google Sheet.`,
    };
  }

  return {
    isFullMonth: true,
    isCompletedFullMonth: true,
    key,
    label,
    reason: "",
  };
}

export default function YtReportPanel({ role }: YtReportPanelProps) {
  const monthOptions = useMemo(() => buildMonthOptions(24), []);
  const defaultMonth = monthOptions[1] || monthOptions[0];
  const [startDate, setStartDate] = useState(
    () => defaultMonth?.startDate || ""
  );
  const [endDate, setEndDate] = useState(() => defaultMonth?.endDate || "");

  const monthValidation = useMemo(
    () => validateFullMonthRange(startDate, endDate),
    [startDate, endDate]
  );
  const matchedMonthOption = useMemo(
    () =>
      monthOptions.find(
        (opt) =>
          startDate === opt.startDate &&
          (endDate === opt.endDate || endDate === opt.fullMonthEndDate)
      ),
    [monthOptions, startDate, endDate]
  );
  const canWriteToSheet = monthValidation.isCompletedFullMonth;

  const [channels, setChannels] = useState<YtReportChannelItem[]>([]);
  const [loadingChannels, setLoadingChannels] = useState(true);
  const [connecting, setConnecting] = useState(false);

  const [rows, setRows] = useState<YtReportRow[]>([]);
  const [channelErrors, setChannelErrors] = useState<YtReportChannelError[]>([]);
  const [loadingReport, setLoadingReport] = useState(false);
  const [exportingExcel, setExportingExcel] = useState(false);
  const [syncingSheet, setSyncingSheet] = useState(false);

  const loadChannels = useCallback(async () => {
    setLoadingChannels(true);
    const result = await fetchYtReportChannels();
    setLoadingChannels(false);

    if (!result.ok) {
      notifyAdminError(result.message);
      return;
    }

    setChannels(result.channels);
  }, []);

  useEffect(() => {
    loadChannels();
  }, [loadChannels]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type !== "YT_REPORT_OAUTH_RESULT") {
        return;
      }
      setConnecting(false);
      if (event.data.ok) {
        notifyAdminSuccess(event.data.message || "YouTube channel connected.");
        loadChannels();
      } else {
        notifyAdminError(event.data.message || "YouTube connection failed.");
      }
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [loadChannels]);

  const handleConnectChannel = async () => {
    setConnecting(true);
    const result = await startYtReportOAuth();
    if (!result.ok || !result.authUrl) {
      setConnecting(false);
      notifyAdminError(result.message);
      return;
    }

    const popup = window.open(
      result.authUrl,
      "yt_report_oauth",
      "width=560,height=680,menubar=no,toolbar=no"
    );

    if (!popup) {
      setConnecting(false);
      notifyAdminError("Popup was blocked. Please allow popups for this site.");
      return;
    }

    const pollTimer = window.setInterval(() => {
      if (popup.closed) {
        window.clearInterval(pollTimer);
        setConnecting(false);
        loadChannels();
      }
    }, 1000);
  };

  const handleDisconnectChannel = async (channel: YtReportChannelItem) => {
    const confirmed = window.confirm(
      `Disconnect channel "${channel.channelTitle}"?`
    );
    if (!confirmed) {
      return;
    }

    const result = await disconnectYtReportChannel(channel.youtubeChannelId);
    if (!result.ok) {
      notifyAdminError(result.message);
      return;
    }

    notifyAdminSuccess(result.message);
    loadChannels();
  };

  const handleFetchFreshReport = async () => {
    if (!startDate || !endDate || startDate > endDate) {
      notifyAdminError("Select a valid start and end date.");
      return;
    }

    setLoadingReport(true);
    const result = await fetchFreshYtReport(startDate, endDate);
    setLoadingReport(false);

    if (!result.ok) {
      notifyAdminError(result.message);
      return;
    }

    setRows(result.rows);
    setChannelErrors(result.errors);
    notifyAdminSuccess(`Loaded fresh report for ${result.rows.length} channel(s).`);
  };

  const handleExportExcel = async () => {
    if (!startDate || !endDate || startDate > endDate) {
      notifyAdminError("Select a valid start and end date.");
      return;
    }

    setExportingExcel(true);
    const result = await downloadYtReportExcel(startDate, endDate);
    setExportingExcel(false);

    if (!result.ok) {
      notifyAdminError(result.message);
      return;
    }

    notifyAdminSuccess(result.message);
  };

  const handleSyncSheet = async () => {
    if (!startDate || !endDate || startDate > endDate) {
      notifyAdminError("Select a valid start and end date.");
      return;
    }

    if (!monthValidation.isCompletedFullMonth) {
      notifyAdminError(
        monthValidation.reason ||
          "Select a complete finished month before writing to Google Sheet."
      );
      return;
    }

    setSyncingSheet(true);
    const result = await syncYtReportToGoogleSheet(startDate, endDate);
    setSyncingSheet(false);

    if (!result.ok) {
      notifyAdminError(result.message);
      return;
    }

    setRows(result.rows);
    setChannelErrors(result.errors);
    notifyAdminSuccess(result.message);
  };

  const handleSelectMonth = (monthKey: string) => {
    const selected = monthOptions.find((opt) => opt.key === monthKey);
    if (!selected) {
      return;
    }
    setStartDate(selected.startDate);
    setEndDate(selected.endDate);
  };

  return (
    <Stack sx={{ gap: 2.5, height: "calc(100vh - 32px)", overflow: "hidden" }}>
      {/* Header & Connected Channels */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          borderRadius: 3,
          border: (theme) => `1px solid ${theme.palette.divider}`,
        }}
      >
        <Stack
          direction="row"
          sx={{
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Box>
            <Typography component="h2" sx={{ fontSize: 22, fontWeight: 700 }}>
              {role === "accountant"
                ? "YouTube Accounting & Channel Reports"
                : "My YouTube Channel Reports"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {role === "accountant"
                ? `Connected channels across all authors: ${channels.length}`
                : "Connect each YouTube channel once, then view live reports or export Excel anytime."}
            </Typography>
          </Box>

          {role === "author" && (
            <Button
              variant="contained"
              onClick={handleConnectChannel}
              disabled={connecting}
              startIcon={
                connecting ? <CircularProgress size={18} color="inherit" /> : null
              }
            >
              {connecting ? "Connecting..." : "Connect YouTube Channel"}
            </Button>
          )}
        </Stack>

        {role === "author" ? (
          <Alert severity="info" sx={{ mt: 2 }}>
            Google always shows <strong>Gmail accounts</strong> first — that is
            normal. To connect <strong>Sabeel Kids</strong>,{" "}
            <strong>Sabeel Toons</strong>, or another Brand Account channel: click
            Connect again, then on Google&apos;s chooser pick the{" "}
            <strong>YouTube channel / Brand Account name</strong> (or that
            channel&apos;s own Gmail), not only the same Gmail that owns Story
            Book. One OAuth click = one channel. Repeat for each channel.
          </Alert>
        ) : null}

        <Stack
          direction="row"
          sx={{ gap: 1, flexWrap: "wrap", mt: 2, alignItems: "center" }}
        >
          {loadingChannels ? (
            <CircularProgress size={22} />
          ) : channels.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              {role === "author"
                ? "No YouTube channels connected yet. Click 'Connect YouTube Channel' above."
                : "No authors have connected any YouTube channels yet."}
            </Typography>
          ) : (
            channels.map((ch) => {
              const handle = ch.customUrl
                ? ch.customUrl.startsWith("@")
                  ? ch.customUrl
                  : `@${ch.customUrl}`
                : "";
              const baseLabel = handle
                ? `${ch.channelTitle} (${handle})`
                : ch.channelTitle;
              return (
                <Chip
                  key={ch.youtubeChannelId}
                  avatar={
                    ch.channelThumbnail ? (
                      <Avatar src={ch.channelThumbnail} alt={ch.channelTitle} />
                    ) : undefined
                  }
                  label={
                    role === "accountant" && ch.adminName
                      ? `${baseLabel} · ${ch.adminName}`
                      : baseLabel
                  }
                  onDelete={
                    role === "author"
                      ? () => handleDisconnectChannel(ch)
                      : undefined
                  }
                  variant="outlined"
                  color="primary"
                />
              );
            })
          )}
        </Stack>
      </Paper>

      {/* Date Range & Action Bar */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          borderRadius: 3,
          border: (theme) => `1px solid ${theme.palette.divider}`,
        }}
      >
        <Stack
          direction="row"
          sx={{
            gap: 2,
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Stack direction="row" sx={{ gap: 1.5, flexWrap: "wrap", alignItems: "center" }}>
            <TextField
              label="Start Date"
              type="date"
              size="small"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              label="End Date"
              type="date"
              size="small"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              select
              label="Month"
              size="small"
              value={matchedMonthOption ? matchedMonthOption.key : ""}
              onChange={(e) => handleSelectMonth(e.target.value)}
              sx={{ minWidth: 235 }}
              slotProps={{
                inputLabel: { shrink: true },
                select: {
                  displayEmpty: true,
                  renderValue: (selected) => {
                    const key = String(selected || "");
                    if (key) {
                      const found = monthOptions.find((opt) => opt.key === key);
                      if (found) return found.label;
                    }
                    if (monthValidation.isCompletedFullMonth && monthValidation.label) {
                      return monthValidation.label;
                    }
                    if (monthValidation.isFullMonth && monthValidation.label) {
                      return (
                        <Typography component="span" variant="body2" color="warning.main">
                          {monthValidation.label} (In progress)
                        </Typography>
                      );
                    }
                    return (
                      <Typography component="span" variant="body2" color="text.secondary">
                        Custom Range
                      </Typography>
                    );
                  },
                  MenuProps: {
                    slotProps: {
                      paper: {
                        sx: { maxHeight: 320 },
                      },
                    },
                  },
                },
              }}
            >
              {monthOptions.map((opt) => (
                <MenuItem key={opt.key} value={opt.key}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>
          </Stack>

          <Stack direction="row" sx={{ gap: 1.5, flexWrap: "wrap" }}>
            <Button
              variant="contained"
              onClick={handleFetchFreshReport}
              disabled={loadingReport || channels.length === 0}
              startIcon={
                loadingReport ? <CircularProgress size={18} color="inherit" /> : null
              }
            >
              Get Fresh Report
            </Button>

            <Button
              variant="outlined"
              onClick={handleExportExcel}
              disabled={exportingExcel || channels.length === 0}
              startIcon={
                exportingExcel ? <CircularProgress size={18} color="inherit" /> : null
              }
            >
              Export Excel
            </Button>

            {role === "accountant" && (
              <Tooltip
                title={
                  !canWriteToSheet
                    ? monthValidation.reason
                    : channels.length === 0
                      ? "Connect at least one YouTube channel first."
                      : ""
                }
                arrow
              >
                <span>
                  <Button
                    variant="contained"
                    color="secondary"
                    onClick={handleSyncSheet}
                    disabled={
                      syncingSheet || channels.length === 0 || !canWriteToSheet
                    }
                    startIcon={
                      syncingSheet ? (
                        <CircularProgress size={18} color="inherit" />
                      ) : null
                    }
                  >
                    Write to Google Sheet
                  </Button>
                </span>
              </Tooltip>
            )}
          </Stack>
        </Stack>

        {role === "accountant" && !canWriteToSheet && (
          <Typography
            variant="caption"
            color="warning.main"
            sx={{ display: "block", mt: 1 }}
          >
            {monthValidation.reason}
          </Typography>
        )}
      </Paper>

      {channelErrors.length > 0 && (
        <Stack sx={{ gap: 1 }}>
          {channelErrors.map((err) => (
            <Alert key={err.youtubeChannelId} severity="warning">
              <strong>{err.channelTitle}:</strong> {err.message}
            </Alert>
          ))}
        </Stack>
      )}

      {/* Fresh Report Table */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          flex: 1,
          borderRadius: 3,
          border: (theme) => `1px solid ${theme.palette.divider}`,
          overflow: "auto",
        }}
      >
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>Year</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>Date of Report</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>Admin Name</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>Channel Name</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>Month</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>Subs Gained</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>Subs Last of Month</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>Growth Rate</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>Total Views</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>No.Video</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>No.Shorts</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>Watch Time (Hrs)</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>Comments</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>Estimated Revenue ($)</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>Shorts Revenue ($)</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>Impression</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>CTR</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>Avg View Duration</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>Shorts Views</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>Shorts Watch Time (Hrs)</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>Shorts Avg Duration</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>Shorts Shown in Feed</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>Shorts Subs Gained</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={23} align="center" sx={{ py: 6, color: "text.secondary" }}>
                  {loadingReport
                    ? "Fetching fresh YouTube analytics..."
                    : "Choose a date range and click 'Get Fresh Report' to load live data."}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={`${row.youtubeChannelId}-${row.month}`} hover>
                  <TableCell align="center" sx={{ whiteSpace: "nowrap" }}>{row.year}</TableCell>
                  <TableCell align="center" sx={{ whiteSpace: "nowrap" }}>{row.dateOfReport}</TableCell>
                  <TableCell align="center" sx={{ whiteSpace: "nowrap" }}>{row.adminName}</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                    {row.channelName}
                  </TableCell>
                  <TableCell align="center" sx={{ whiteSpace: "nowrap" }}>{row.month}</TableCell>
                  <TableCell align="center">{row.subscribersGained.toLocaleString()}</TableCell>
                  <TableCell align="center">{row.subscribersLastOfMonth.toLocaleString()}</TableCell>
                  <TableCell align="center">{row.subscriberGrowthRate}%</TableCell>
                  <TableCell align="center">{row.totalViews.toLocaleString()}</TableCell>
                  <TableCell align="center">{row.noVideo}</TableCell>
                  <TableCell align="center">{row.noShorts}</TableCell>
                  <TableCell align="center">{row.totalWatchTimeHours.toLocaleString()}</TableCell>
                  <TableCell align="center">{row.numberOfComments.toLocaleString()}</TableCell>
                  <TableCell align="center">
                    ${(row.revenue ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </TableCell>
                  <TableCell align="center">
                    ${(row.shortsRevenue ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </TableCell>
                  <TableCell align="center">{row.impressions.toLocaleString()}</TableCell>
                  <TableCell align="center">{row.ctr}%</TableCell>
                  <TableCell align="center">{formatDurationMmSs(row.averageViewDuration)}</TableCell>
                  <TableCell align="center">{(row.shortsViews ?? 0).toLocaleString()}</TableCell>
                  <TableCell align="center">{(row.shortsWatchTimeHours ?? 0).toLocaleString()}</TableCell>
                  <TableCell align="center">{formatDurationMmSs(row.shortsAverageViewDuration ?? 0)}</TableCell>
                  <TableCell align="center">{(row.shortsShownInFeed ?? 0).toLocaleString()}</TableCell>
                  <TableCell align="center">{(row.shortsSubscribersGained ?? 0).toLocaleString()}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Stack>
  );
}
