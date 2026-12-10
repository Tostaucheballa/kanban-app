import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../api/client";
import { deleteUser } from "./usersSlice";

export const fetchTasks = createAsyncThunk("tasks/fetch", async ({ userId } = {}) =>
  api(userId ? `/tasks?userId=${userId}` : "/tasks")
);

export const createTask = createAsyncThunk("tasks/create", async (task) =>
  api("/tasks", { method: "POST", body: JSON.stringify(task) })
);

export const updateTask = createAsyncThunk("tasks/update", async ({ id, ...changes }) =>
  api(`/tasks/${id}`, { method: "PATCH", body: JSON.stringify(changes) })
);

export const deleteTask = createAsyncThunk("tasks/delete", async (id) => {
  await api(`/tasks/${id}`, { method: "DELETE" });
  return id;
});

const tasksSlice = createSlice({
  name: "tasks",
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        const i = state.items.findIndex((t) => t.id === action.payload.id);
        if (i !== -1) state.items[i] = action.payload;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.items = state.items.filter((t) => t.id !== action.payload);
      })

      .addCase(deleteUser.fulfilled, (state, action) => {
        state.items = state.items.filter((t) => t.userId !== action.payload);
      })

      .addMatcher(
        (action) =>
          action.type.startsWith("tasks/") &&
          action.type.endsWith("/rejected") &&
          action.type !== fetchTasks.rejected.type,
        (state, action) => {
          state.error = action.error.message;
        }
      );
  },
});

export default tasksSlice.reducer;