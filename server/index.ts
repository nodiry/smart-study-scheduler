import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import { authRoutes } from "./routes/auth";
import { userRoutes } from "./routes/user";
import { testRoutes } from "./routes/test";
import cors from "cors";

const PORT = Number(Bun.env.PORT) || 3003;
const MONGO = Bun.env.MONGO_URI ?? "mongodb://localhost:27017/smart-scheduler";
const origin = Bun.env.ORIGIN ?? ["http://localhost:5173"];
const app = express();

app
  .use(cors({ origin, credentials: true }))
  .use(cookieParser())
  .use(express.json());

app.use("/auth", authRoutes);
app.use("/user", userRoutes);
app.use("/test", testRoutes);

// Global error handler — prevents unhandled rejections from crashing the process
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.message);
  res.status(500).json({ message: "Internal server error" });
});

app.listen(PORT, () => console.log(`Server on :${PORT}`));

mongoose
  .connect(MONGO)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB error:", err.message));
