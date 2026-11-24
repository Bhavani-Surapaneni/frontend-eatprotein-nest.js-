import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { RootState } from "../store";
import { api, imageUrl } from "../../api/client";
import { platformSignIn, platformSignOut } from "../../api/platform";

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  roleId?: string;
  role?: string;
  orgId?: string;
  avatarUrl?: string;
};

const STORAGE_KEY = "ep_admin_profile";

/** Customers and delivery boys use the apps, not the admin panel. */
const BLOCKED_ROLES = ["5", "7"];

function loadProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

function saveProfile(profile: UserProfile | null) {
  try {
    if (profile) localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* private mode: the session simply isn't remembered */
  }
}

/** User/login: username is the e-mail or phone number. */
export const login = createAsyncThunk("auth/login", async (input: { username: string; password: string }, { rejectWithValue }) => {
  try {
    const { result: u } = await api.post<any>("User/login", input);
    if (BLOCKED_ROLES.includes(String(u.role_id))) {
      return rejectWithValue("This account cannot use the admin panel.");
    }
    const profile: UserProfile = {
      id: String(u.id),
      name: u.name || "",
      email: u.email || "",
      phone: u.phone || "",
      roleId: String(u.role_id ?? ""),
      role: u.roleName || "",
      orgId: String(u.orgId ?? ""),
      avatarUrl: imageUrl(u.image_path) || undefined,
    };
    // Same credentials for the nutrition and subscription staff APIs (token-based).
    // A failure here does not block the shop screens; those pages explain it.
    await platformSignIn(input.username, input.password);
    saveProfile(profile);
    return profile;
  } catch (e) {
    return rejectWithValue(e instanceof Error ? e.message : "Login failed");
  }
});

interface AuthState {
  profile: UserProfile | null;
  status: "idle" | "loading" | "failed";
  error: string | null;
}

const initialState: AuthState = { profile: loadProfile(), status: "idle", error: null };

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setProfile(state, action) {
      state.profile = action.payload;
      saveProfile(action.payload);
    },
    signOut(state) {
      platformSignOut();
      state.profile = null;
      saveProfile(null);
    },
  },
  extraReducers: (b) => {
    b.addCase(login.pending, (s) => {
      s.status = "loading";
      s.error = null;
    })
      .addCase(login.fulfilled, (s, a) => {
        s.status = "idle";
        s.profile = a.payload;
      })
      .addCase(login.rejected, (s, a) => {
        s.status = "failed";
        s.error = (a.payload as string) || a.error.message || "Login failed";
      });
  },
});

export const { setProfile, signOut } = authSlice.actions;

export const selectAuth = (state: RootState) => state.auth;

export default authSlice.reducer;
