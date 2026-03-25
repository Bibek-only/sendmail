import type { Request, Response, NextFunction } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { ApiError } from "../utils/apiError.js";
import { validEnv } from "../validator/envValidator.js";
import { db } from "../db/db.js";
interface accessTokenPayload extends JwtPayload {
  userId: string;
  email: string;
}
const adminMiddleware = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    // check the mail in env

    // check the role and match the email in env
    const user = await db.user.findUnique({
      where: {
        id: req.userId!,
        email: req.userEmail!,
      },
      select: {
        role: true,
        roleStatus: true,
      },
    });

    if (!user) {
      throw new ApiError(400, "Access denied no user account not found");
    }

    if (user.role != "ADMIN") {
      throw new ApiError(400, "Access denied not an admin account");
    }

    if (user.roleStatus!= "APPROVED") {
      throw new ApiError(400, "Access denied as access is not approved");
    }

    next();
  },
);

export { adminMiddleware };
