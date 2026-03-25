import { Router } from "express";
import { signup } from "../controller/user/signup.controller.js";
import { signin } from "../controller/user/signin.controller.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { logout } from "../controller/user/logout.controller.js";

const userRouter = Router();

userRouter.route("/signup").post(signup);
userRouter.route("/signin").post(signin);
userRouter.route("/logout").delete(authMiddleware,logout)
export {userRouter}