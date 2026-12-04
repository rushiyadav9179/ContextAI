import type {
  Request,
  Response,
  NextFunction
} from "express";

export function restrictDemoMode(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  if (process.env.DEMO_MODE === "true") {
    return res.status(403).json({
      success: false,
      message:
        "This operation is disabled in public demo mode."
    });
  }

  next();
}