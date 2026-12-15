export type NavigationButtonData = {
  id: string;
  type: "home" | "project";
  title: string;
  image: string;
  projectId?: string;
};

export type VideoData = {
  _id: string;
  projectId: string;
  title: string;
  thumbnail: string;
  duration?: number;
  season?: number;
  episode?: number;
  likeCount?: number;
  localLikeCount?: number;
  saveCount?: number;
  viewCount?: number;
  commentCount?: number;
  appViewCount?: number;
  youtubePublishedAt?: number;
  youtubeListOrder?: number;
};

export type NavbarProps = {
  allVideos: VideoData[];
  suggestedVideos: VideoData[];
  navigationButtons: NavigationButtonData[];
  selectedNav: string;
  setSelectedNav: (nav: string) => void;
  openSearch: () => void;
};

export type AppCatalogueProps = {
  navigationButtons: NavigationButtonData[];
  homeVideos: VideoData[];
  suggestedVideos: VideoData[];
  featuredVideos: VideoData[];
  allVideos: VideoData[];
  selectedVideos: VideoData[];
  selectedNav?: string;
  openToolbar: () => void;
};
