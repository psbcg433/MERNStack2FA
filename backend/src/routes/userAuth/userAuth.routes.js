import { Router } from "express";
import {
  getAuthStatus,
  registerUser,
  loginUser,
  logoutUser,
  setup2fa,
  verify2fa,
  reset2fa,
} from "./userAuth.controller.js";

import isAuthenticated from "../../middlewares/auth.middleware.js";


const userAuthRouter = Router();



userAuthRouter.post("/register", registerUser);
userAuthRouter.post("/login", loginUser); 
userAuthRouter.get("/status", getAuthStatus);
userAuthRouter.post("/logout", isAuthenticated, logoutUser);
userAuthRouter.post("/2fa/setup", isAuthenticated, setup2fa);
userAuthRouter.post("/2fa/verify", isAuthenticated, verify2fa);
userAuthRouter.post("/2fa/reset", isAuthenticated, reset2fa);

export default userAuthRouter;