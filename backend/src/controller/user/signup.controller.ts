import { asyncHandler } from "../../utils/asyncHandler.js";
import type { Request, Response } from "express";

import { ApiError } from "../../utils/apiError.js";
import { ApiResponse } from "../../utils/apiResponse.js";
import { db } from "../../db/db.js";


import { signupSchema } from "../../validator/userSignupValidator.js";
import bcrypt from "bcryptjs";
import { validEnv } from "../../validator/envValidator.js";
import { createAccessToken } from "../../helper/createAccessToken.js";

const signup = asyncHandler(async (req: Request, res: Response) => {
  const bodyDataValidation = signupSchema.safeParse(req.body);

  if (!bodyDataValidation.success) {
    throw new ApiError(
      422,
      "Validation failed",
      bodyDataValidation.error.issues,
    );
  }

  const { fullName, email, password } = bodyDataValidation.data;

  const existingUser = await db.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existingUser) {
    throw new ApiError(409, "User already exists with this email");
  }

  const hashedPassword = await bcrypt.hash(
    password,
    validEnv.BCRYPT_SALT_ROUNDS,
  );

  const createdUser = await db.user.create({
    data: {
      fullName,
      email,
      password: hashedPassword,
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      roleStatus: true,
    },
  });
  const accessToken = await createAccessToken({
    userId: createdUser.id,
    email: createdUser.email,
    roleStatus: createdUser.roleStatus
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
    .json(new ApiResponse(201, createdUser, "User registered successfully"));
});

export { signup };
