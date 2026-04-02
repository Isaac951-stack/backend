const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
require("dotenv").config();
const cloudinary = require("cloudinary").v2;

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Static serving for public assets
app.use(express.static(path.join(__dirname, "..", "public")));

// Cloudinary configuration
// Prefer CLOUDINARY_URL, otherwise use discrete vars
if (process.env.CLOUDINARY_URL) {
  cloudinary.config({
    secure: true,
  });
} else if (
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
} else {
  console.warn(
    "Cloudinary not configured. Set CLOUDINARY_URL or cloud_name/api_key/api_secret in .env"
  );
}

// Configure Multer in-memory storage for direct Cloudinary upload
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB
  fileFilter: (req, file, cb) => {
    const isImage = /^image\//.test(file.mimetype);
    cb(isImage ? null : new Error("Only image uploads are allowed"), isImage);
  },
});

// Upload endpoint → stream to Cloudinary
app.post("/upload", upload.single("photo"), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const folder = process.env.CLOUDINARY_FOLDER || "photo-feed";
    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: "image",
          tags: ["photo-feed"],
          use_filename: false,
          unique_filename: true,
          overwrite: false,
        },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        }
      );
      stream.end(req.file.buffer);
    });

    return res.status(201).json({
      public_id: uploadResult.public_id,
      url: uploadResult.secure_url,
      width: uploadResult.width,
      height: uploadResult.height,
      format: uploadResult.format,
    });
  } catch (err) {
    return next(err);
  }
});

// List photos endpoint → fetch from Cloudinary
app.get("/photos", async (req, res, next) => {
  try {
    const folder = process.env.CLOUDINARY_FOLDER || "photo-feed";
    const search = await cloudinary.search
      .expression(`folder:${folder} OR tags=photo-feed`)
      .with_field("tags")
      .sort_by("created_at", "desc")
      .max_results(60)
      .execute();

    const images = (search.resources || [])
      .filter((r) => r.resource_type === "image")
      .map((r) => ({
        public_id: r.public_id,
        url: r.secure_url,
        width: r.width,
        height: r.height,
        format: r.format,
      }));

    res.json(images);
  } catch (err) {
    next(err);
  }
});

// Fallback to index.html for root
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

// Centralized error handler to return JSON on upload errors
// Includes Multer errors like file size limit or invalid mime type
app.use((err, req, res, next) => {
  if (!err) return next();
  console.error("Error:", err.message);
  const isSizeLimit = err.code === "LIMIT_FILE_SIZE";
  const status = isSizeLimit ? 413 : 400;
  res.status(status).json({ error: err.message || "Upload failed" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
