import { validEnv } from "../validator/envValidator.js";
import jwt from "jsonwebtoken";
import { ApiError } from "../utils/apiError.js";
import type { ROLE_STATUS } from "../generated/prisma/enums.js";

type accessTokenType = {
  userId: string;
  email: string;
  roleStatus: ROLE_STATUS
};
const createAccessToken = async (userInfo: accessTokenType) => {
  try {
    const accessToken = jwt.sign(userInfo, validEnv.ACCESS_TOKEN_SECRET, {
      expiresIn: `${validEnv.ACCESS_TOKEN_EXPIRY}d`,
    } as any);
    return accessToken;
  } catch (error: any) {
    throw new ApiError(
      500,
      error?.message || "Something went wrong while generating access token",
    );
  }
};

export { createAccessToken };
