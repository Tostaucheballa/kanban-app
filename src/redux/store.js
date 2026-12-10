import { configureStore } from "@reduxjs/toolkit";
import auth from "./authSlice";
import tasks from "./tasksSlice";
import users from "./usersSlice";

export default configureStore({ reducer: { auth, tasks, users } });