import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../api/client";
import { withoutPassword } from "./helpers";

const SELF_ERROR = "Per il tuo account usa la pagina Profilo";

export const fetchUsers = createAsyncThunk("users/fetch", async () => {
  const users = await api("/users");
  return users.map(withoutPassword);
});

export const createUser = createAsyncThunk(
  "users/create",
  async (user, { rejectWithValue }) => {
    const existing = await api(`/users?email=${encodeURIComponent(user.email)}`);
    if (existing.length > 0) return rejectWithValue("Email già registrata");
    const created = await api("/users", { method: "POST", body: JSON.stringify(user) });
    return withoutPassword(created);
  }
);

export const updateUser = createAsyncThunk(
  "users/update",
  async ({ id, ...changes }, { getState, rejectWithValue }) => {
    if (getState().auth.user.id === id) return rejectWithValue(SELF_ERROR);
    if (changes.email) {
      const sameEmail = await api(`/users?email=${encodeURIComponent(changes.email)}`);
      if (sameEmail.some((u) => u.id !== id)) {
        return rejectWithValue("Email già usata da un altro utente");
      }
    }
    const updated = await api(`/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(changes),
    });
    return withoutPassword(updated);
  }
);

export const deleteUser = createAsyncThunk(
  "users/delete",
  async (id, { getState, rejectWithValue }) => {
    if (getState().auth.user.id === id) return rejectWithValue(SELF_ERROR);
    // JSON Server non gestisce le relazioni: eliminiamo noi i task dell'utente, poi l'utente
    const tasks = await api(`/tasks?userId=${id}`);
    for (const task of tasks) {
      await api(`/tasks/${task.id}`, { method: "DELETE" });
    }
    await api(`/users/${id}`, { method: "DELETE" });
    return id;
  }
);

const usersSlice = createSlice({
  name: "users",
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(createUser.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        const i = state.items.findIndex((u) => u.id === action.payload.id);
        if (i !== -1) state.items[i] = action.payload;
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.items = state.items.filter((u) => u.id !== action.payload);
      });
  },
});

export default usersSlice.reducer;