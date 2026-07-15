const express = require("express");
const { google } = require("googleapis");
const User = require("../models/User");

const router = express.Router();

// Create Google Sheet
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

    const sheets = google.sheets({
      version: "v4",
      auth: oauth2Client,
    });

    const response = await sheets.spreadsheets.create({
      requestBody: {
        properties: {
          title: "My First Google Sheet",
        },
      },
    });

    res.json({
      message: "Google Sheet Created Successfully",
      spreadsheet: response.data,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Failed to create Google Sheet",
      error: err.message,
    });
  }
});

module.exports = router;