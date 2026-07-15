const express = require("express");
const passport = require("passport");

const router = express.Router();

// Google Login
router.get(
  "/google",
  passport.authenticate("google", {
    scope: [
      "profile",
      "email",
      "https://www.googleapis.com/auth/drive",
      "https://www.googleapis.com/auth/spreadsheets",
      "https://www.googleapis.com/auth/documents",
    ],
    accessType: "offline",
    prompt: "consent",
  })
);

// Google Callback
router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: "/auth/failure",
    session: false,
  }),
  (req, res) => {
    res.json({
      message: "Google Login Successful",
      user: req.user.displayName,
      email: req.user.email,
      accessToken: req.user.accessToken,
      refreshToken: req.user.refreshToken,
    });
  }
);

// Failure Route
router.get("/failure", (req, res) => {
  res.status(401).json({
    message: "Authentication Failed",
  });
});

module.exports = router;