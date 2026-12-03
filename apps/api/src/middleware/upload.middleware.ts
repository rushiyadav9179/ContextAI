import multer from "multer";
import { extname } from "node:path";

const storage = multer.memoryStorage();

export const upload = multer({
  storage,

  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1
  },

  fileFilter: (_req, file, cb) => {
    const extension = extname(file.originalname).toLowerCase();

    const isPDF =
      extension === ".pdf" &&
      file.mimetype === "application/pdf";

    const isTXT =
      extension === ".txt" &&
      file.mimetype === "text/plain";

    if (isPDF || isTXT) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF and TXT files are allowed"));
    }
  }
});