import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";

const SECRET = Bun.env.SAUCE ?? "dev-secret-change-in-production";

export interface Auth extends Request {
  userId?: string;
  deviceId?: string;
}

export function check(req: Auth, res: Response, next: NextFunction): void {
  const did = checkDID(req);
  if (!did) {
    res.status(400).json({ message: "Qurilma ID yo'q" });
    return;
  }

  let token = req.headers.Access?.toString();
  if (!token) token = req.cookies?.Access;

  if (!token) {
    res.status(401).json({ message: "Kirish tokeni yo'q" });
    return;
  }

  try {
    const decoded = jwt.verify(token, SECRET) as { id: string; did: string };

    if (decoded.did !== did) {
      res.status(403).json({ message: "Qurilma mos kelmadi" });
      return;
    }

    req.userId = decoded.id;
    req.deviceId = decoded.did;
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
}

export const checkDID = (req: Request): string | undefined => {
  let did = req.headers.deviceid?.toString();
  if (!did) did = req.cookies?.DID;
  return did;
};

export const setCookie = (res: Response, id: string, did: string) => {
  res.cookie("Access", jwt.sign({ id, did }, SECRET, { expiresIn: "12h" }), {
    httpOnly: true,
    secure: true,
    sameSite: "none", // better for security (no CSRF)
    maxAge: 12 * 60 * 60 * 1000, // 12h
  });
};

export const setDIDCookie = (res: Response): string => {
  const did = randomUUID();
  res.cookie("DID", did, {
    httpOnly: false,
    secure: true,
    sameSite: "none",
    maxAge: 365 * 24 * 60 * 60 * 1000,
  });
  return did;
};

export const removeCookie = (res: Response) => {
  res.clearCookie("Access");
};
