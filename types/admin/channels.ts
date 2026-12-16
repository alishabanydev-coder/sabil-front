export type YouTubeAutoSyncMode = "off" | "add" | "update" | "both";

export type AdminChannelProjectRecord = {
  _id: string;
  id: string;
  name: string;
  thumbnail: string;
  youtubeAutoSync?: boolean;
  youtubeAutoSyncMode?: YouTubeAutoSyncMode | null;
};

export type AdminChannelVideoRecord = {
  _id: string;
  id?: string;
  title: string;
  url: string;
  thumbnail: string;
  description: string;
  season: number;
  episode: number;
  isPublished?: boolean;
  tags?: string[];
  viewCount?: number;
  likeCount?: number;
  commentCount?: number;
  duration?: number;
  youtubeVideoId?: string;
  youtubeChannelId?: string;
};

export type ConnectedYouTubeChannelRecord = {
  _id: string;
  youtubeChannelId: string;
  channelTitle: string;
  channelThumbnail?: string;
  customUrl?: string;
  updatedAt?: string;
};

export type YouTubeVideoFetchedDetails = {
  youtubeVideoId: string;
  youtubeChannelId: string;
  youtubeChannelTitle: string;
  title: string;
  description: string;
  tags: string[];
  viewCount: number;
  likeCount: number;
  commentCount: number;
  duration?: number;
  thumbnailUrl?: string;
  thumbnail?: string;
  thumbnailPath?: string;
  posterError?: string;
  publishedAt?: string | null;
  matchedOwnerChannel: boolean;
};

