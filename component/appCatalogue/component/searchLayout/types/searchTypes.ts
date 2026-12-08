import { ElementType } from "react";
import { VideoData } from "../../navbarTypes";
import { SvgIconProps } from "@mui/material";

export type SearchLayoutProps = {
    isOpen: boolean;
    closeFn: () => void;
    allVideos: VideoData[];
    isNative?: boolean;
  };
  
export  type ReactionKind = "save" | "like" | "view";
  
 export type StatConfig = {
    kind: ReactionKind;
    color: string;
    label: string;
    idleIcon: ElementType<SvgIconProps>;
    activeIcon: ElementType<SvgIconProps>;
  };