import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../services/api";

// Fetch current user from backend (cookie-based session)
export const fetchMe = createAsyncThunk("auth/fetchMe", async (_, thunkAPI) => {
  try {
    const res = await api.get("/api/auth/me", { withCredentials: true });
    return res.data; // make sure backend returns { user: {...} }
  } catch (e) {
    return thunkAPI.rejectWithValue(e.response?.data || { msg: "Not authenticated" });
  }
});

// Rehydrate user from localStorage if available
const initialState = {
  user: JSON.parse(localStorage.getItem("user")) || null,
  loading: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginSuccess: (state, action) => {
      state.user = action.payload.user;
      localStorage.setItem("user", JSON.stringify(action.payload.user));
    },
    logout: (state) => {
      state.user = null;
      localStorage.removeItem("user");
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMe.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload.user || action.payload;
        state.loading = false;
        localStorage.setItem("user", JSON.stringify(state.user));
      })
      .addCase(fetchMe.rejected, (state) => {
        state.user = null;
        state.loading = false;
        localStorage.removeItem("user");
      });
  },
});

export const { loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;
