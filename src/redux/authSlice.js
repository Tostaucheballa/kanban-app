import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../api/client";
import { withoutPassword } from "./helpers";

export const login = createAsyncThunk(
  "auth/login",
  async ({ email, password }, { rejectWithValue }) => {
    const users = await api(
      `/users?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`
    );
    if (users.length === 0) return rejectWithValue("Credenziali non valide");
    return withoutPassword(users[0]);
  }
);

export const register = createAsyncThunk(
  "auth/register",
  async ({ name, email, password }, { rejectWithValue }) => {
    const existing = await api(`/users?email=${encodeURIComponent(email)}`);
    if (existing.length > 0) return rejectWithValue("Email già registrata");
    const created = await api("/users", {
      method: "POST",
      body: JSON.stringify({ name, email, password, role: "user" }),
    });
    return withoutPassword(created);
  }
);

export const updateProfile = createAsyncThunk(
  "auth/updateProfile",
  async ({ id, name, email }, { rejectWithValue }) => {
    const sameEmail = await api(`/users?email=${encodeURIComponent(email)}`);
    // l'email può già essere la mia: è un conflitto solo se appartiene a un altro utente
    if (sameEmail.some((u) => u.id !== id)) {
      return rejectWithValue("Email già usata da un altro utente");
    }
    const updated = await api(`/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ name, email }),
    });
    return withoutPassword(updated);
  }
);

export const changePassword = createAsyncThunk(
  "auth/changePassword",
  async ({ id, currentPassword, newPassword }, { rejectWithValue }) => {
    // Simulazione: leggiamo l'utente dall'API e confrontiamo la password attuale
    const stored = await api(`/users/${id}`);
    if (stored.password !== currentPassword) {
      return rejectWithValue("La password attuale non è corretta");
    }
    await api(`/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ password: newPassword }),
    });
    return true;
  }
);

const savedUser = JSON.parse(localStorage.getItem("user") || "null");

const authSlice = createSlice({
  name: "auth",
  initialState: { user: savedUser, loading: false, error: null },
  reducers: {
    logout(state) {
      state.user = null;
      localStorage.removeItem("user");
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    [login, register].forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.loading = true;
          state.error = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.loading = false;
          state.user = action.payload;
          localStorage.setItem("user", JSON.stringify(action.payload));
        })
        .addCase(thunk.rejected, (state, action) => {
          state.loading = false;
          state.error = action.payload || action.error.message;
        });
    });

    // Per il profilo gestiamo solo il successo: l'errore lo mostra il form
    builder.addCase(updateProfile.fulfilled, (state, action) => {
      state.user = action.payload;
      localStorage.setItem("user", JSON.stringify(action.payload));
    });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;