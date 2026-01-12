// src/modules/fitness/rewards/rewardsmemberSlice.ts
import { createSlice, PayloadAction, createAsyncThunk } from "@reduxjs/toolkit";

export interface Reward {
  id: string;
  name: string;
  description: string;
  image: string;
  category:
    | "Food"
    | "Merchandise"
    | "Service"
    | "Fitness Equipment"
    | "Nutrition"
    | "Apparel"
    | "Wellness"
    | "Services"
    | "Digital"
    | "Travel"
    | "Entertainment";
  pointsRequired: number;
  value: number; // in rupees
  available: boolean;
  limitPerMember: number;
  validUntil: string;
  partner?: string;
  partnerType?: string;
  stockCount?: number;
  featured?: boolean;
  popular?: boolean;
  redemptionInstructions?: string;
  termsAndConditions?: string;
  created?: string;
}

export interface MemberReward {
  id: string;
  memberId: string;
  rewardId: string;
  rewardName: string;
  redeemedAt: string;
  status: "Redeemed" | "Used" | "Expired";
  value: number;
  usedAt?: string;
  expiresAt?: string;
}

export interface WeeklyGoal {
  id: string;
  memberId: string;
  weekStart: string;
  weekEnd: string;
  targetCalories: number;
  currentCalories: number;
  completed: boolean;
  rewardsUnlocked: boolean;
  rewardsClaimed: boolean;
}

export interface MemberRewardProgress {
  memberId: string;
  memberName: string;
  memberImage: string;
  memberEmail?: string;
  memberPhone?: string;
  currentWeekStart: string;
  currentWeekEnd: string;
  currentWeekCalories: number;
  weeklyTarget: number;
  weeklyProgress: number; // percentage
  goalsAchieved: number; // total count
  availableRewards: number;
  redeemedRewards: number;
  lastGoalAchieved: string;
  totalPointsEarned: number;
  membershipType?: "Basic" | "Premium" | "VIP";
}

interface RewardsState {
  rewards: Reward[];
  memberRewards: MemberReward[];
  weeklyGoals: WeeklyGoal[];
  memberProgress: MemberRewardProgress[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

// Function to generate mock rewards
const generateRewards = (): Reward[] => {
  const rewards: Reward[] = [];

  // Add sample data
  rewards.push({
    id: "r1",
    name: "Protein Bowl",
    description: "Nutritious protein-rich bowl with fresh ingredients",
    image: "https://picsum.photos/seed/proteinbowl/200/200.jpg",
    category: "Food",
    pointsRequired: 6000,
    value: 299,
    available: true,
    limitPerMember: 2,
    validUntil: "2024-12-31",
    partner: "NutriMax",
    partnerType: "Nutrition Company",
    stockCount: 50,
    featured: true,
    popular: false,
    redemptionInstructions:
      "Show this voucher at the counter to claim your protein bowl.",
    termsAndConditions:
      "Valid until 31st December 2024. Cannot be combined with other offers.",
    created: new Date().toISOString().slice(0, 19).replace("T", " "),
  });

  rewards.push({
    id: "r2",
    name: "Protein Smoothie",
    description: "Refreshing protein smoothie with fruits and supplements",
    image: "https://picsum.photos/seed/proteinsmoothie/200/200.jpg",
    category: "Food",
    pointsRequired: 4000,
    value: 199,
    available: true,
    limitPerMember: 3,
    validUntil: "2024-12-31",
    partner: "NutriMax",
    partnerType: "Nutrition Company",
    stockCount: 100,
    featured: false,
    popular: true,
    redemptionInstructions:
      "Show this voucher at the counter to claim your protein smoothie.",
    termsAndConditions:
      "Valid until 31st December 2024. Cannot be combined with other offers.",
    created: new Date().toISOString().slice(0, 19).replace("T", " "),
  });

  rewards.push({
    id: "r3",
    name: "Healthy Food Voucher",
    description: "Voucher worth ₹500 for healthy food items",
    image: "https://picsum.photos/seed/foodvoucher/200/200.jpg",
    category: "Food",
    pointsRequired: 6000,
    value: 500,
    available: true,
    limitPerMember: 1,
    validUntil: "2024-12-31",
    partner: "Healthy Eats",
    partnerType: "Retailer",
    stockCount: 30,
    featured: false,
    popular: false,
    redemptionInstructions: "Present this voucher at any Healthy Eats store.",
    termsAndConditions:
      "Valid until 31st December 2024. Cannot be exchanged for cash.",
    created: new Date().toISOString().slice(0, 19).replace("T", " "),
  });

  rewards.push({
    id: "r4",
    name: "Personal Training Session",
    description: "One-on-one session with a certified trainer",
    image: "https://picsum.photos/seed/training/200/200.jpg",
    category: "Service",
    pointsRequired: 8000,
    value: 1500,
    available: true,
    limitPerMember: 1,
    validUntil: "2024-12-31",
    partner: "Personal Training Co.",
    partnerType: "Service Provider",
    stockCount: 20,
    featured: true,
    popular: true,
    redemptionInstructions:
      "Book your session using the code provided in the app.",
    termsAndConditions:
      "Valid until 31st December 2024. Subject to trainer availability.",
    created: new Date().toISOString().slice(0, 19).replace("T", " "),
  });

  rewards.push({
    id: "r5",
    name: "Fitness Water Bottle",
    description: "Premium insulated water bottle for workouts",
    image: "https://picsum.photos/seed/bottle/200/200.jpg",
    category: "Merchandise",
    pointsRequired: 3000,
    value: 599,
    available: true,
    limitPerMember: 1,
    validUntil: "2024-12-31",
    partner: "FitGear Pro",
    partnerType: "Fitness Brand",
    stockCount: 100,
    featured: false,
    popular: false,
    redemptionInstructions: "Collect your bottle from the front desk.",
    termsAndConditions: "Valid until 31st December 2024. While stocks last.",
    created: new Date().toISOString().slice(0, 19).replace("T", " "),
  });

  rewards.push({
    id: "r6",
    name: "Protein Bar Pack",
    description: "Pack of 12 high-protein energy bars",
    image: "https://picsum.photos/seed/proteinbar/200/200.jpg",
    category: "Food",
    pointsRequired: 2500,
    value: 399,
    available: true,
    limitPerMember: 2,
    validUntil: "2024-12-31",
    partner: "NutriMax",
    partnerType: "Nutrition Company",
    stockCount: 80,
    featured: false,
    popular: true,
    redemptionInstructions:
      "Show this voucher at the counter to claim your protein bar pack.",
    termsAndConditions:
      "Valid until 31st December 2024. Cannot be combined with other offers.",
    created: new Date().toISOString().slice(0, 19).replace("T", " "),
  });

  // Generate additional mock data
  for (let i = 7; i <= 20; i++) {
    const categories: Reward["category"][] = [
      "Food",
      "Merchandise",
      "Service",
      "Fitness Equipment",
      "Nutrition",
      "Apparel",
      "Wellness",
      "Services",
      "Digital",
      "Travel",
      "Entertainment",
    ];
    const partners = [
      "NutriMax",
      "FitGear Pro",
      "Healthy Eats",
      "Personal Training Co.",
      "ActiveWear",
      "Zen Spa",
      "Fitness App Plus",
      "Travel Fit",
      "StreamFit",
    ];
    const partnerTypes = [
      "Nutrition Company",
      "Fitness Brand",
      "Retailer",
      "Service Provider",
      "Digital Platform",
      "Travel Agency",
      "Entertainment",
    ];

    const category = categories[Math.floor(Math.random() * categories.length)];
    const partner = partners[Math.floor(Math.random() * partners.length)];
    const partnerType =
      partnerTypes[Math.floor(Math.random() * partnerTypes.length)];

    const daysToExpire = Math.floor(Math.random() * 365) + 30;
    const isValid = Math.random() > 0.2;

    rewards.push({
      id: `r${i}`,
      name: `${category} Reward ${i}`,
      description: `Special ${category.toLowerCase()} reward for our valued members`,
      image: `https://picsum.photos/seed/${category.toLowerCase()}${i}/200/200.jpg`,
      category,
      pointsRequired: Math.floor(Math.random() * 8000) + 2000,
      value: Math.floor(Math.random() * 2000) + 100,
      available: isValid,
      limitPerMember: Math.floor(Math.random() * 3) + 1,
      validUntil: new Date(Date.now() + daysToExpire * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10),
      partner,
      partnerType,
      stockCount: isValid ? Math.floor(Math.random() * 100) + 10 : undefined,
      featured: Math.random() > 0.8,
      popular: Math.random() > 0.7,
      redemptionInstructions: `Follow the instructions provided in the app to claim your ${category.toLowerCase()} reward.`,
      termsAndConditions: `Valid until the expiry date. Cannot be combined with other offers.`,
      created: new Date(
        Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000
      )
        .toISOString()
        .slice(0, 19)
        .replace("T", " "),
    });
  }

  return rewards;
};

// Function to generate mock member progress data
const generateMemberProgress = (): MemberRewardProgress[] => {
  const progress: MemberRewardProgress[] = [];

  // Get current week start and end dates
  const today = new Date();
  const currentDay = today.getDay();
  const diff = today.getDate() - currentDay + (currentDay === 0 ? -6 : 1);
  const weekStart = new Date(today.setDate(diff));
  const weekEnd = new Date(today.setDate(diff + 6));

  // Generate sample data for 20 members
  for (let i = 1; i <= 20; i++) {
    const currentCalories = Math.floor(Math.random() * 6000);
    const goalsAchieved = Math.floor(Math.random() * 10);
    const redeemedRewards = Math.floor(Math.random() * 8);
    const membershipTypes: ("Basic" | "Premium" | "VIP")[] = [
      "Basic",
      "Premium",
      "VIP",
    ];
    const membershipType =
      membershipTypes[Math.floor(Math.random() * membershipTypes.length)];

    // Calculate last goal achieved date
    const daysAgo = Math.floor(Math.random() * 30);
    const lastGoalAchieved = new Date(
      Date.now() - daysAgo * 24 * 60 * 60 * 1000
    )
      .toISOString()
      .slice(0, 10);

    progress.push({
      memberId: i.toString(),
      memberName: `Member ${i}`,
      memberImage: `https://picsum.photos/seed/member${i}/100/100.jpg`,
      memberEmail: `member${i}@example.com`,
      memberPhone: `+91 98765 4321${i.toString().padStart(2, "0")}`,
      currentWeekStart: weekStart.toISOString().slice(0, 10),
      currentWeekEnd: weekEnd.toISOString().slice(0, 10),
      currentWeekCalories: currentCalories,
      weeklyTarget: 6000,
      weeklyProgress: Math.round((currentCalories / 6000) * 100),
      goalsAchieved,
      availableRewards: goalsAchieved - redeemedRewards,
      redeemedRewards,
      lastGoalAchieved,
      totalPointsEarned:
        goalsAchieved * 1000 + Math.floor(Math.random() * 5000),
      membershipType,
    });
  }

  return progress;
};

// Function to generate mock member rewards
const generateMemberRewards = (): MemberReward[] => {
  const rewards: MemberReward[] = [];

  // Generate some sample member rewards
  for (let i = 1; i <= 30; i++) {
    const memberId = Math.floor(Math.random() * 20) + 1;
    const rewardId = `r${Math.floor(Math.random() * 6) + 1}`;
    const statuses: MemberReward["status"][] = ["Redeemed", "Used", "Expired"];
    const status = statuses[Math.floor(Math.random() * statuses.length)];

    // Generate dates
    const daysAgo = Math.floor(Math.random() * 30);
    const redeemedAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 19)
      .replace("T", " ");

    const usedAt =
      status === "Used"
        ? new Date(
            Date.now() -
              Math.floor(Math.random() * daysAgo) * 24 * 60 * 60 * 1000
          )
            .toISOString()
            .slice(0, 19)
            .replace("T", " ")
        : undefined;

    const expiresAt =
      status === "Expired"
        ? new Date(
            Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000
          )
            .toISOString()
            .slice(0, 19)
            .replace("T", " ")
        : undefined;

    rewards.push({
      id: `mr${i}`,
      memberId: memberId.toString(),
      rewardId,
      rewardName: `Reward ${rewardId}`,
      redeemedAt,
      status,
      value: Math.floor(Math.random() * 1000) + 100,
      usedAt,
      expiresAt,
    });
  }

  return rewards;
};

const initialState: RewardsState = {
  rewards: generateRewards(),
  memberRewards: generateMemberRewards(),
  weeklyGoals: [],
  memberProgress: generateMemberProgress(),
  status: "idle",
  error: null,
};

// Async thunk for fetching rewards data
export const fetchRewardsData = createAsyncThunk(
  "rewards/fetchRewardsData",
  async (_, { rejectWithValue }) => {
    try {
      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 500));

      return {
        rewards: initialState.rewards,
        memberProgress: initialState.memberProgress,
        memberRewards: initialState.memberRewards,
      };
    } catch (error) {
      return rejectWithValue(error.message || "Failed to fetch rewards data");
    }
  }
);

// Async thunk for fetching a specific reward's winners
export const fetchRewardWinners = createAsyncThunk(
  "rewards/fetchRewardWinners",
  async (rewardId, { rejectWithValue }) => {
    try {
      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Filter member rewards for this specific reward
      const rewardWinners = initialState.memberRewards.filter(
        (mr) => mr.rewardId === rewardId
      );

      return { rewardId, winners: rewardWinners };
    } catch (error) {
      return rejectWithValue(error.message || "Failed to fetch reward winners");
    }
  }
);

// Async thunk for redeeming a reward
export const redeemReward = createAsyncThunk(
  "rewards/redeemReward",
  async ({ memberId, rewardId }, { rejectWithValue }) => {
    try {
      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 500));

      return { memberId, rewardId };
    } catch (error) {
      return rejectWithValue(error.message || "Failed to redeem reward");
    }
  }
);

// Async thunk for marking a reward as used
export const useReward = createAsyncThunk(
  "rewards/useReward",
  async (memberRewardId, { rejectWithValue }) => {
    try {
      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 500));

      return memberRewardId;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to use reward");
    }
  }
);

// Async thunk for updating member progress
export const updateMemberProgress = createAsyncThunk(
  "rewards/updateMemberProgress",
  async ({ memberId, calories }, { rejectWithValue }) => {
    try {
      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 500));

      return { memberId, calories };
    } catch (error) {
      return rejectWithValue(
        error.message || "Failed to update member progress"
      );
    }
  }
);

const rewardsMembersSlice = createSlice({
  name: "rewards",
  initialState,
  reducers: {
    addReward: (state, action: PayloadAction<Reward>) => {
      state.rewards.push({ ...action.payload, id: Date.now().toString() });
    },
    editReward: (state, action: PayloadAction<Reward>) => {
      const index = state.rewards.findIndex((r) => r.id === action.payload.id);
      if (index !== -1) state.rewards[index] = action.payload;
    },
    deleteReward: (state, action: PayloadAction<string>) => {
      state.rewards = state.rewards.filter((r) => r.id !== action.payload);
      // Also delete any member rewards associated with this reward
      state.memberRewards = state.memberRewards.filter(
        (mr) => mr.rewardId !== action.payload
      );
    },
    toggleRewardStatus: (state, action: PayloadAction<string>) => {
      const reward = state.rewards.find((r) => r.id === action.payload);
      if (reward) {
        reward.available = !reward.available;
      }
    },
    updateMemberProgressLocal: (
      state,
      action: PayloadAction<{ memberId: string; calories: number }>
    ) => {
      const memberIndex = state.memberProgress.findIndex(
        (m) => m.memberId === action.payload.memberId
      );

      if (memberIndex !== -1) {
        const member = state.memberProgress[memberIndex];
        member.currentWeekCalories += action.payload.calories;
        member.weeklyProgress = Math.round(
          (member.currentWeekCalories / member.weeklyTarget) * 100
        );
        member.totalPointsEarned += Math.floor(action.payload.calories / 10);

        // Check if goal is achieved
        if (
          member.currentWeekCalories >= member.weeklyTarget &&
          member.weeklyProgress >= 100
        ) {
          member.goalsAchieved += 1;
          member.availableRewards += 1;
          member.lastGoalAchieved = new Date().toISOString().slice(0, 10);
        }
      }
    },
    claimWeeklyReward: (state, action: PayloadAction<string>) => {
      const memberIndex = state.memberProgress.findIndex(
        (m) => m.memberId === action.payload
      );

      if (memberIndex !== -1) {
        const member = state.memberProgress[memberIndex];
        if (member.availableRewards > 0) {
          member.availableRewards -= 1;
          member.redeemedRewards += 1;

          // Add to member rewards
          state.memberRewards.push({
            id: Date.now().toString(),
            memberId: action.payload,
            rewardId: "weekly",
            rewardName: "Weekly Goal Reward",
            redeemedAt: new Date().toISOString().slice(0, 19).replace("T", " "),
            status: "Redeemed",
            value: 500,
          });
        }
      }
    },
    redeemRewardLocal: (
      state,
      action: PayloadAction<{ memberId: string; rewardId: string }>
    ) => {
      const { memberId, rewardId } = action.payload;
      const memberIndex = state.memberProgress.findIndex(
        (m) => m.memberId === memberId
      );

      if (memberIndex !== -1) {
        const member = state.memberProgress[memberIndex];
        if (member.availableRewards > 0) {
          member.availableRewards -= 1;
          member.redeemedRewards += 1;

          // Find the reward details
          const reward = state.rewards.find((r) => r.id === rewardId);
          if (reward) {
            // Add to member rewards
            state.memberRewards.push({
              id: Date.now().toString(),
              memberId,
              rewardId,
              rewardName: reward.name,
              redeemedAt: new Date()
                .toISOString()
                .slice(0, 19)
                .replace("T", " "),
              status: "Redeemed",
              value: reward.value,
            });
          }
        }
      }
    },
    useRewardLocal: (state, action: PayloadAction<string>) => {
      const memberRewardIndex = state.memberRewards.findIndex(
        (mr) => mr.id === action.payload
      );

      if (memberRewardIndex !== -1) {
        state.memberRewards[memberRewardIndex].status = "Used";
        state.memberRewards[memberRewardIndex].usedAt = new Date()
          .toISOString()
          .slice(0, 19)
          .replace("T", " ");
      }
    },
    expireRewardLocal: (state, action: PayloadAction<string>) => {
      const memberRewardIndex = state.memberRewards.findIndex(
        (mr) => mr.id === action.payload
      );

      if (memberRewardIndex !== -1) {
        state.memberRewards[memberRewardIndex].status = "Expired";
        state.memberRewards[memberRewardIndex].expiresAt = new Date()
          .toISOString()
          .slice(0, 19)
          .replace("T", " ");
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRewardsData.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchRewardsData.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.rewards = action.payload.rewards;
        state.memberProgress = action.payload.memberProgress;
        state.memberRewards = action.payload.memberRewards;
      })
      .addCase(fetchRewardsData.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Failed to fetch rewards data";
      })
      .addCase(fetchRewardWinners.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchRewardWinners.fulfilled, (state, action) => {
        state.status = "succeeded";
        // Update member rewards for this specific reward if needed
      })
      .addCase(fetchRewardWinners.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error || "Failed to fetch reward winners";
      })
      .addCase(redeemReward.fulfilled, (state, action) => {
        state.redeemRewardLocal(action.payload);
      })
      .addCase(useReward.fulfilled, (state, action) => {
        state.useRewardLocal(action.payload);
      })
      .addCase(updateMemberProgress.fulfilled, (state, action) => {
        state.updateMemberProgressLocal(action.payload);
      });
  },
});

export const {
  addReward,
  editReward,
  deleteReward,
  toggleRewardStatus,
  updateMemberProgressLocal,
  claimWeeklyReward,
  redeemRewardLocal,
  useRewardLocal,
  expireRewardLocal,
  clearError,
} = rewardsMembersSlice.actions;
export default rewardsMembersSlice.reducer;
