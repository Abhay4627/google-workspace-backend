const express = require("express");
const { google } = require("googleapis");
const multer = require("multer");
const fs = require("fs");
const User = require("../models/User");

const router = express.Router();

const upload = multer({
  dest: "uploads/",
});

// =======================
// List Google Drive Files
// =======================
router.get("/files/:email", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.params.email });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    oauth2Client.setCredentials({
      access_token: user.accessToken,
      refresh_token: user.refreshToken,
    });

    const drive = google.drive({
      version: "v3",
      auth: oauth2Client,
    });

    const response = await drive.files.list({
      pageSize: 10,
      fields: "files(id,name,mimeType)",
    });

    res.json(response.data.files);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Error fetching Drive files",
      error: err.message,
    });
  }
});

// =======================
// Upload File to Google Drive
// =======================
router.post("/upload/:email", upload.single("file"), async (req, res) => {
  try {
    const user = await User.findOne({ email: req.params.email });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    oauth2Client.setCredentials({
      access_token: user.accessToken,
      refresh_token: user.refreshToken,
    });

    const drive = google.drive({
      version: "v3",
      auth: oauth2Client,
    });

    const response = await drive.files.create({
      requestBody: {
        name: req.file.originalname,
      },
      media: {
        mimeType: req.file.mimetype,
        body: fs.createReadStream(req.file.path),
      },
      fields: "id,name",
    });

    fs.unlinkSync(req.file.path);

    res.json({
      message: "File uploaded successfully",
      file: response.data,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Upload failed",
      error: err.message,
    });
  }
});

module.exports = router;