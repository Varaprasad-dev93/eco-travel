// store/useEcoScoreStore.ts
import { create } from "zustand";
import axios, { AxiosRequestConfig } from "axios";

// ---------- Types ----------
export type Period = "daily" | "weekly" | "monthly" | "yearly" | "lifetime";

export interface TransportationStats {
  totalRides: number;
  totalDistance: number;
  totalCarbonSaved: number;
  byType: Record<string, any>;
}

export interface EnvironmentalStats {
  carbonFootprint: number;
  carbonOffset: number;
  treesEquivalent: number;
  waterSaved: number;
  energySaved: number;
}

export interface SocialStats {
  ridesShared: number;
  peopleHelped: number;
  communitiesJoined: number;
  eventsAttended: number;
  postsCreated: number;
  friendsAdded: number;
}

export interface Achievements {
  badgesEarned: { badgeId: string; name?: string; icon?: string; color?: string; rarity?: string; earnedAt?: string }[];
  milestones: any[];
}

export interface Rankings {
  carbonSaving: { rank: number | null; percentile: number | null };
  socialImpact: { rank: number | null; percentile: number | null };
  overall: { rank: number | null; percentile: number | null; score: number };
}

export interface Goals {
  carbonSavingTarget: number;
  ridesTarget: number;
  distanceTarget: number;
  progress: {
    carbon: number;
    rides: number;
    distance: number;
  };
}

export interface EcoStatsData {
  period: Period;
  transportation: TransportationStats;
  environmental: EnvironmentalStats;
  social: SocialStats;
  achievements: Achievements;
  rankings: Rankings;
  goals: Goals;
}

export interface LeaderboardEntry {
  rank: number;
  user: {
    id: string;
    name: string;
    avatar?: string;
  };
  score: number;
  metric: string;
  achievements: {
    badgesCount: number;
    milestonesCount: number;
  };
  period: Period;
  lastUpdated: string;
}

export interface UserPosition {
  rank: number;
  score: number;
  totalParticipants: number;
}

export type SummaryData = Record<
  Period,
  {
    carbonSaved: number;
    ridesCount: number;
    distance: number;
    ecoScore: number;
    rank: number | null;
  }
>;

export interface RecentBadge {
  id: string;
  name: string;
  icon: string;
  color: string;
  earnedAt: string;
}

// ---------- Store State ----------
interface EcoScoreState {
  ecoScore: EcoStatsData | null;
  leaderboard: LeaderboardEntry[];
  userPosition: UserPosition | null;
  summary: SummaryData | null;
  recentAchievements: RecentBadge[];

  loading: {
    ecoScore: boolean;
    leaderboard: boolean;
    summary: boolean;
  };
  error: {
    ecoScore: string | null;
    leaderboard: string | null;
    summary: string | null;
  };

  fetchEcoScore: (period?: Period) => Promise<void>;
  fetchLeaderboard: (category?: string, period?: Period, limit?: number, timeframe?: string) => Promise<void>;
  fetchSummary: () => Promise<void>;
}

// ---------- Helper ----------
const fetchData = async <T>(
  set: (fn: (state: EcoScoreState) => Partial<EcoScoreState>) => void,
  key: keyof EcoScoreState["loading"],
  url: string,
  config?: AxiosRequestConfig
): Promise<T | null> => {
  // Set loading
  set((state) => ({
    loading: { ...state.loading, [key]: true },
    error: { ...state.error, [key]: null },
  }));

  try {
    const res = await axios.get<T>(url, config);
    set((state) => ({
      loading: { ...state.loading, [key]: false },
    }));
    return res.data;
  } catch (err: any) {
    set((state) => ({
      loading: { ...state.loading, [key]: false },
      error: { ...state.error, [key]: err.message || "Request failed" },
    }));
    return null;
  }
};

// ---------- Zustand Store ----------
export const useEcoScoreStore = create<EcoScoreState>((set) => ({
  ecoScore: null,
  leaderboard: [],
  userPosition: null,
  summary: null,
  recentAchievements: [],
  loading: { ecoScore: false, leaderboard: false, summary: false },
  error: { ecoScore: null, leaderboard: null, summary: null },

  fetchEcoScore: async (period = "lifetime") => {
    const data = await fetchData<{ data: EcoStatsData }>(set, "ecoScore", `/api/eco-score?period=${period}`);
    if (data) set({ ecoScore: data.data });
  },

  fetchLeaderboard: async (category = "overall", period = "lifetime", limit = 50, timeframe = "all_time") => {
    const data = await fetchData<{ data: { leaderboard: LeaderboardEntry[]; userPosition: UserPosition } }>(
      set,
      "leaderboard",
      `/api/eco-score/leaderboard`,
      { params: { category, period, limit, timeframe } }
    );
    if (data) set({ leaderboard: data.data.leaderboard, userPosition: data.data.userPosition });
  },

  fetchSummary: async () => {
    const data = await fetchData<{ data: { summary: SummaryData; recentAchievements: RecentBadge[] } }>(
      set,
      "summary",
      `/api/eco-score/summary`
    );
    if (data) set({ summary: data.data.summary, recentAchievements: data.data.recentAchievements });
  },
}));
