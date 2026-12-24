"use client";

import { useVideoReaction } from "@/component/appCatalogue/hooks/useVideoReaction";
import BookmarkBorderOutlinedIcon from "@mui/icons-material/BookmarkBorderOutlined";
import BookmarkOutlinedIcon from "@mui/icons-material/BookmarkOutlined";
import FavoriteBorderRoundedIcon from "@mui/icons-material/FavoriteBorderRounded";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import { CircularProgress } from "@mui/material";
import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

const SAVE_COLOR = "#fff";
const LIKE_COLOR = "#fff";
// const SAVE_COLOR = "#0F70E3";
// const LIKE_COLOR = "#FB5C73";

type WatchPlyrReactionControlsProps = {
  plyrRoot: HTMLElement;
  videoId: string;
  saveCount?: number;
  likeCount?: number;
};

function ReactionControlButton({
  label,
  active,
  pending,
  color,
  idleIcon,
  activeIcon,
  onToggle,
}: {
  label: string;
  active: boolean;
  pending: boolean;
  color: string;
  idleIcon: ReactNode;
  activeIcon: ReactNode;
  onToggle: () => void;
}) {
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (pending) {
      return;
    }
    onToggle();
  };

  return (
    <button
      type="button"
      className="plyr__control"
      aria-label={label}
      aria-pressed={active}
      disabled={pending}
      onClick={handleClick}
      onPointerDown={(event) => event.stopPropagation()}
    >
      {pending ? (
        <CircularProgress
          className="watch-plyr-reaction-icon"
          size="1em"
          thickness={6}
          sx={{
            color,
            fontSize: "var(--plyr-control-icon-size, 18px)",
          }}
        />
      ) : (
        <span
          className="watch-plyr-reaction-icon"
          style={{ color: active ? color : "currentColor" }}
        >
          {active ? activeIcon : idleIcon}
        </span>
      )}
    </button>
  );
}

const WatchPlyrReactionControls = ({
  plyrRoot,
  videoId,
  saveCount = 0,
  likeCount = 0,
}: WatchPlyrReactionControlsProps) => {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const save = useVideoReaction(videoId, "save", saveCount);
  const like = useVideoReaction(videoId, "like", likeCount);

  useEffect(() => {
    let mount: HTMLElement | null = null;

    const attach = () => {
      if (mount?.isConnected) {
        return true;
      }

      const settingsMenu = plyrRoot.querySelector(
        ".plyr__controls .plyr__menu"
      );
      const parent = settingsMenu?.parentElement;
      if (!settingsMenu || !parent) {
        return false;
      }

      mount = document.createElement("span");
      mount.className = "watch-plyr-reactions";
      parent.insertBefore(mount, settingsMenu);
      setHost(mount);
      return true;
    };

    if (attach()) {
      return () => {
        mount?.remove();
        setHost(null);
      };
    }

    const observer = new MutationObserver(() => {
      if (attach()) {
        observer.disconnect();
      }
    });
    observer.observe(plyrRoot, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mount?.remove();
      setHost(null);
    };
  }, [plyrRoot]);

  if (!host) {
    return null;
  }

  return createPortal(
    <>
      <ReactionControlButton
        label={save.active ? "Remove from saved" : "Save"}
        active={save.active}
        pending={save.pending}
        color={SAVE_COLOR}
        idleIcon={<BookmarkBorderOutlinedIcon />}
        activeIcon={<BookmarkOutlinedIcon />}
        onToggle={() => {
          void save.toggle();
        }}
      />
      <ReactionControlButton
        label={like.active ? "Unlike" : "Like"}
        active={like.active}
        pending={like.pending}
        color={LIKE_COLOR}
        idleIcon={<FavoriteBorderRoundedIcon />}
        activeIcon={<FavoriteRoundedIcon />}
        onToggle={() => {
          void like.toggle();
        }}
      />
    </>,
    host
  );
};

export default WatchPlyrReactionControls;
