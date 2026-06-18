import { Router } from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/user";
import {
  checkDID,
  removeCookie,
  setCookie,
  setDIDCookie,
} from "../plugins/auth";

const SECRET = Bun.env.SAUCE ?? "dev-secret-change-in-production";

export const authRoutes = Router();

authRoutes.post("/signup", async (req, res): Promise<void> => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ message: "Email and password required" });
      return;
    }
    if (await User.findOne({ email })) {
      res.status(409).json({ message: "Email already registered" });
      return;
    }
    const deviceId = setDIDCookie(res);
    const hashed = await Bun.password.hash(password);
    await User.create({ email, password: hashed, deviceId });
    // deviceId included so mobile clients can store it (web uses the Set-Cookie header)
    res.status(201).json({ message: "Account created", deviceId });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

authRoutes.post("/signin", async (req, res): Promise<void> => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ message: "Email and password required" });
      return;
    }
    const did = checkDID(req);
    const user = await User.findOne({ email });
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    const valid = await Bun.password.verify(password, user.password);
    if (!valid) {
      res.status(401).json({ message: "Invalid credentials" });
      return;
    }
    if (!user.deviceId || did !== user.deviceId) setDIDCookie(res);

    const deviceIdForToken = user.deviceId || "";
    setCookie(res, user._id.toString(), deviceIdForToken);
    // accessToken included so mobile clients can store it (web uses the Set-Cookie header)
    const accessToken = jwt.sign({ id: user._id.toString(), did: deviceIdForToken }, SECRET, { expiresIn: "12h" });

    const { password: _, ...safeUser } = user.toObject();
    res.json({ user: safeUser, accessToken });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

authRoutes.post("/logout", (_req, res) => {
  removeCookie(res);
  res.json({ message: "Logged out" });
});
