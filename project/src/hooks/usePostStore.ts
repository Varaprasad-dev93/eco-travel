// store/usePostStore.ts
import { create } from "zustand";
import axios from "axios";

// -------------------- Types --------------------
export interface Author {
  id: string;
  name: string;
  avatar?: string;
}

export interface LocationData {
  name?: string;
  coordinates?: [number, number];
  placeId?: string;
}

export interface RelatedTo {
  type: string;
  id: string;
  metadata?: {
    placeName?: string;
    placeCategory?: string;
  };
}

export interface PostContent {
  text?: string;
  media?: string[];
  tags?: string[];
  mentions?: string[];
  location?: LocationData;
}

export interface Engagement {
  likes: {
    count: number;
    users: { userId: string; likedAt: string }[];
  };
  comments: { count: number };
}

export interface Comment {
  id: string;
  author: Author;
  content: {
    text?: string;
    media?: string[];
  };
  parentCommentId?: string | null;
  engagement: {
    replies?: { count: number };
  };
  createdAt: string;
}

export interface Post {
  id: string;
  author: Author;
  content: PostContent;
  type: string;
  visibility: string;
  relatedTo?: RelatedTo;
  engagement: Engagement;
  isLiked: boolean;
  comments?: Comment[];
  createdAt: string;
  updatedAt?: string;
}

// -------------------- Store --------------------
interface PostStore {
  posts: Post[];
  selectedPost: Post | null;
  loading: boolean;
  error: string | null;

  fetchPosts: (params?: { page?: number; limit?: number; type?: string; authorId?: string }) => Promise<void>;
  fetchPostById: (postId: string) => Promise<void>;
  createPost: (postData: Partial<Post>) => Promise<void>;
  likePost: (postId: string, likeType?: string) => Promise<void>;
  addComment: (postId: string, commentData: { text: string; parentCommentId?: string; media?: string[] }) => Promise<void>;
}

export const usePostStore = create<PostStore>((set, get) => ({
  posts: [],
  selectedPost: null,
  loading: false,
  error: null,

  // Fetch timeline posts
  fetchPosts: async (params) => {
    set({ loading: true, error: null });
    try {
      const res = await axios.get("/api/posts", { params });
      set({ posts: res.data.data, loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || "Failed to load posts", loading: false });
    }
  },

  // Fetch single post with comments
  fetchPostById: async (postId) => {
    set({ loading: true, error: null });
    try {
      const res = await axios.get(`/api/posts/${postId}`);
      set({ selectedPost: res.data.data, loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || "Failed to load post", loading: false });
    }
  },

  // Create a new post
  createPost: async (postData) => {
    set({ loading: true, error: null });
    try {
      const res = await axios.post("/api/posts", postData);
      set((state) => ({
        posts: [res.data.data, ...state.posts],
        loading: false
      }));
    } catch (err: any) {
      set({ error: err.response?.data?.message || "Failed to create post", loading: false });
    }
  },

  // Like / Unlike post
  likePost: async (postId, likeType = "like") => {
    try {
      const res = await axios.post(`/api/posts/${postId}/like`, { likeType });
      const { isLiked } = res.data.data;

      set((state) => ({
        posts: state.posts.map((p) =>
          p.id === postId
            ? {
                ...p,
                isLiked,
                engagement: {
                  ...p.engagement,
                  likes: {
                    ...p.engagement.likes,
                    count: p.engagement.likes.count + (isLiked ? 1 : -1),
                    users: isLiked
                      ? [...p.engagement.likes.users, { userId: "me", likedAt: new Date().toISOString() }]
                      : p.engagement.likes.users.filter((u) => u.userId !== "me")
                  }
                }
              }
            : p
        )
      }));
    } catch (err) {
      console.error("Like post failed", err);
    }
  },

  // Add comment to a post
  addComment: async (postId, commentData) => {
    try {
      const res = await axios.post(`/api/posts/${postId}/comments`, commentData);
      const newComment = res.data.data;

      set((state) => ({
        posts: state.posts.map((p) =>
          p.id === postId
            ? {
                ...p,
                engagement: {
                  ...p.engagement,
                  comments: { count: p.engagement.comments.count + 1 }
                },
                comments: p.comments ? [...p.comments, newComment] : [newComment]
              }
            : p
        ),
        selectedPost:
          state.selectedPost?.id === postId
            ? {
                ...state.selectedPost,
                engagement: {
                  ...state.selectedPost.engagement,
                  comments: { count: state.selectedPost.engagement.comments.count + 1 }
                },
                comments: state.selectedPost.comments
                  ? [...state.selectedPost.comments, newComment]
                  : [newComment]
              }
            : state.selectedPost
      }));
    } catch (err) {
      console.error("Add comment failed", err);
    }
  }
}));
