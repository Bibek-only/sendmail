import express from "express";
import { ApiError } from "./utils/apiError.js";
import { globalErrorHandler } from "./utils/globalErrorHandeller.js";
import cookieParser from "cookie-parser";
import { userRouter } from "./router/user.router.js";
import cors from "cors"

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use(express.json());
app.use(express.urlencoded());
app.use(cookieParser());
app.use(cors({
  origin: ["*"],
  credentials: true
}))

app.use("/api/v1/user",userRouter);

app.get("/health", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "OK",
    data: null,
  });
});

app.use((req, res, next) => {
  next(new ApiError(404, "Route not found"));
});

// handel global error handling
app.use(globalErrorHandler);

export default app;
