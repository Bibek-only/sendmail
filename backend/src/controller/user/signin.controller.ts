import { asyncHandler } from "../../utils/asyncHandler.js";
import type { Request, Response } from "express";

import { ApiError } from "../../utils/apiError.js";
import { ApiResponse } from "../../utils/apiResponse.js";
import { db } from "../../db/db.js";

import { signinSchema } from "../../validator/userSigninValidator.js";
import bcrypt from "bcryptjs";
import { validEnv } from "../../validator/envValidator.js";
import { createAccessToken } from "../../helper/createAccessToken.js";

const signin = asyncHandler(async (req: Request, res: Response) => {
  const bodyDataValidation = signinSchema.safeParse(req.body);

  if (!bodyDataValidation.success) {
    throw new ApiError(
      422,
      "Validation failed",
      bodyDataValidation.error.issues,
    );
  }

  const { email, password } = bodyDataValidation.data;

  const existUser = await db.user.findUnique({
    where: { email },
    select: { id: true },
  });

  // check email is exist or not
  const isExist = await db.user.findUnique({
    where: {
      email: email,
    },
    select: {
      id: true,
      email: true,
      password: true,
      roleStatus: true
    },
  });

  if (!isExist) {
    throw new ApiError(400, "Email is not exist in the database");
  }

  // check password is mathc or not
  // check the pass
  const passCheck: boolean = await bcrypt.compare(
    password,
    isExist.password as string,
  );

  if (!passCheck) {
    throw new ApiError(400, "Provided password is not match");
  }

  const accessToken = await createAccessToken({
    userId: isExist.id,
    email: isExist.email,
    roleStatus: isExist.roleStatus
  });

  res.cookie("accesstoken", `Bearer ${accessToken}`, {
    httpOnly: true,
    sameSite: validEnv.NODE_ENV === "PROD" ? "none" : "lax",
    secure: validEnv.NODE_ENV === "PROD" ? true : false,
    maxAge: 3 * 24 * 60 * 60 * 1000, // 3 days
    path: "/",
  });

  return res
    .status(201)
    .json(new ApiResponse(201, null, "User login successfully"));
});

export { signin };
