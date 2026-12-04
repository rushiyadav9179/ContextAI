import { Router } from "express";
import multer from "multer";
import { upload } from "../middleware/upload.middleware.js";
import { uploadDocument } from "../controllers/document.controller.js";
import { restrictDemoMode } from "../middleware/demo.middleware.js";

const router = Router();

router.post(
  "/upload",
  restrictDemoMode,
  (req, res, next) => {
    upload.single("file")(req, res, (error) => {
      if (error) {
        const status =
          error instanceof multer.MulterError &&
          error.code === "LIMIT_FILE_SIZE"
            ? 413
            : 400;

        return res.status(status).json({
          success: false,
          message: error.message
        });
      }

      next();
    });
  },
  uploadDocument
);

export default router;
