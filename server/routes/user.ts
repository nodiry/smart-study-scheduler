import { Router } from "express";
import { check, type Auth } from "../plugins/auth";
import { User } from "../models/user";

export const userRoutes = Router();

userRoutes.get("/me", check, async (req: Auth, res): Promise<void> => {
  try {
    const user = await User.findById(req.userId).select("-password").lean();

    if (!user) {
      res.status(404).json({ message: "Not found" });
      return;
    }
    res.json({ user });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

userRoutes.put("/me", check, async (req: Auth, res): Promise<void> => {
  try {
    const { username, camera, subjects } = req.body;
    const patch: Record<string, unknown> = { modifiedAt: Date.now() };
    if (username !== undefined) patch.username = username;
    if (camera !== undefined) patch.camera = camera;
    if (subjects !== undefined) patch.subjects = subjects;

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: patch },
      { new: true, select: "-password", strict: false, runValidators: false },
    ).lean();

    if (!user) {
      res.status(404).json({ message: "Not found" });
      return;
    }
    res.json({ user });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

userRoutes.delete("/me", check, async (req: Auth, res): Promise<void> => {
  try {
    await User.findByIdAndDelete(req.userId);
    res.json({ message: "Account deleted" });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});
