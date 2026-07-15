const express = require("express");
const { google } = require("googleapis");
const User = require("../models/User");

const router = express.Router();

// Create Google Document
router.post("/create/:email", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.params.email });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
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

    const docs = google.docs({
      version: "v1",
      auth: oauth2Client,
    });

    const response = await docs.documents.create({
      requestBody: {
        title: "My First Google Document",
      },
    });

    res.json({
      message: "Google Document Created Successfully",
      document: response.data,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Failed to create Google Document",
      error: err.message,
    });
  }
});

module.exports = router;