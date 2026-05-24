export interface Profile {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
  followers_count: number;
  following_count: number;
  posts_count: number;
}

export interface Post {
  id: string;
  user_id: string;
  caption: string | null;
  created_at: string;
  profile: Profile;
  media: PostMedia[];
  likes_count: number;
  comments_count: number;
  bookmarks_count: number;
  has_liked: boolean;
  has_bookmarked: boolean;
}

export interface PostMedia {
  id: string;
  post_id: string;
  url: string;
  type: 'image' | 'video';
  width: number | null;
  height: number | null;
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profile: Profile;
}

export interface Like {
  id: string;
  user_id: string;
  post_id: string;
  created_at: string;
}

export interface Follow {
  id: string;
  follower_id: string;
  following_id: string;
  created_at: string;
}

export interface Bookmark {
  id: string;
  user_id: string;
  post_id: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  from_user_id: string;
  type: 'like' | 'comment' | 'follow' | 'post';
  post_id: string | null;
  read: boolean;
  created_at: string;
  from_user: Profile;
}

export interface Conversation {
  id: string;
  created_at: string;
  participants: Profile[];
  last_message: Message | null;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  sender: Profile;
}
