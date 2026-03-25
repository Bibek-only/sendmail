import type { Request, Response } from "express";
import { db } from "../../db/db.js";
import { ApiError } from "../../utils/apiError.js";
import { ApiResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { validEnv } from "../../validator/envValidator.js";

const logout = asyncHandler(async (req: Request, res: Response) => {
  // get user id from req.user (set by auth middleware)
  const userId = req.userId;

  // add the token to backlist

  const token = req.cookies?.accesstoken;
  const accessToken = token.split(" ")[1];
  await db.backlistToken.create({
    data: {
      token: accessToken
    },
  });

  // clear the cookies
  res.clearCookie("accesstoken", {
    httpOnly: true,
    sameSite: validEnv.NODE_ENV === "PROD" ? "none" : "lax",
    secure: validEnv.NODE_ENV === "PROD" ? true : false,
    path: "/",
  });
  res.clearCookie("refreshtoken", {
    httpOnly: true,
    sameSite: validEnv.NODE_ENV === "PROD" ? "none" : "lax",
    secure: validEnv.NODE_ENV === "PROD" ? true : false,
    path: "/",
  });

  return res
    .status(200)
    .json(new ApiResponse(200, null, "User logged out successfully"));
});

export { logout };
