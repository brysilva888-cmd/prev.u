export interface PostTag {
  id: string;
  username: string;
  x: number; // percentage from left (0 to 100)
  y: number; // percentage from top (0 to 100)
}

export interface CommentItem {
  id: string;
  username: string;
  avatarUrl: string;
  text: string;
  likesCount: number;
  timeElapsed: string; // e.g., '2h', '1d'
  isLikedByMe?: boolean;
}

export interface PostDraft {
  id: string;
  name: string; // Draft display name
  username: string;
  avatarUrl: string;
  location: string;
  isVerified: boolean;
  isSponsored: boolean;
  sponsorName: string;
  images: string[];
  aspectRatio: '1:1' | '4:5' | '16:9' | '9:16';
  likesCount: number;
  caption: string;
  tags: PostTag[];
  comments: CommentItem[];
  createdAt: string;
  viewMode: 'feed' | 'reel' | 'story' | 'explore';
  previewTheme: 'light' | 'dark';
}

export function isVideoUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  if (url.startsWith('data:video/')) return true;
  const cleanUrl = url.split('?')[0].split('#')[0].toLowerCase();
  return (
    cleanUrl.endsWith('.mp4') ||
    cleanUrl.endsWith('.webm') ||
    cleanUrl.endsWith('.mov') ||
    cleanUrl.endsWith('.m4v') ||
    cleanUrl.endsWith('.3gp') ||
    cleanUrl.endsWith('.ogg')
  );
}
