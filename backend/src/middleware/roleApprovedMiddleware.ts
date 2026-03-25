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
const roleApprovedMiddleware = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    if (req.userRoleStatus != "APPROVED") {
      throw new ApiError(400, "Acess is denied as role is not approved");
    }

    next();
  },
);

export { roleApprovedMiddleware };
