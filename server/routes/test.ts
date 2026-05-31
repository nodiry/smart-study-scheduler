import { Router } from "express";
import { check, type Auth } from "../plugins/auth";
import { User } from "../models/user";
import ocean from "../assets/ocean.json";
import asrs from "../assets/asrs.json";
import mctq from "../assets/mctq.json";

export const testRoutes = Router();

const VALID_LANGS = ["en", "ko", "ru"] as const;
type Lang = (typeof VALID_LANGS)[number];

function lang(q: string | undefined): Lang {
  return (VALID_LANGS as readonly string[]).includes(q ?? "") ? (q as Lang) : "en";
}

testRoutes.get("/questions", check, (req: Auth, res) => {
  const l = lang(req.query.lang as string);
  res.json({
    ocean: {
      ...((ocean as any).questions?.[l] ?? (ocean as any).questions?.en ?? {}),
      // results array from metadata for OCEAN type matching (title, domains, desc)
      results: (ocean as any).metadata?.[l]?.results ?? (ocean as any).metadata?.en?.results ?? [],
    },
    asrs: (asrs as any)[l] ?? (asrs as any).en ?? {},
    mctq: (mctq as any)[l] ?? (mctq as any).en ?? {},
  });
});

testRoutes.post("/ocean", check, async (req: Auth, res): Promise<void> => {
  try {
    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: { ocean: req.body.result } },
      { new: true, select: "-password" }
    );
    if (!user) { res.status(404).json({ message: "Not found" }); return; }
    res.json({ user });
  } catch (err: any) { res.status(500).json({ message: err.message }); }
});

testRoutes.post("/asrs", check, async (req: Auth, res): Promise<void> => {
  try {
    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: { asrs: req.body.result } },
      { new: true, select: "-password" }
    );
    if (!user) { res.status(404).json({ message: "Not found" }); return; }
    res.json({ user });
  } catch (err: any) { res.status(500).json({ message: err.message }); }
});

testRoutes.post("/mctq", check, async (req: Auth, res): Promise<void> => {
  try {
    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: { mctq: req.body.result } },
      { new: true, select: "-password" }
    );
    if (!user) { res.status(404).json({ message: "Not found" }); return; }
    res.json({ user });
  } catch (err: any) { res.status(500).json({ message: err.message }); }
});
