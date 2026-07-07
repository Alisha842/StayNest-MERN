const express = require("express");
const router = express.Router();
const passport = require("passport");
const authController = require("../controllers/auth");
const catchAsync = require("../utils/catchAsync");

// Routes for Registration (Signup)
router.get("/signup", authController.renderSignup);
router.post("/signup", catchAsync(authController.signup));

// Routes for Authentication (Login)
router.get("/login", authController.renderLogin);

// passport.authenticate middleware validates the password using the local strategy.
// It automatically redirects to login page with a flash message on failure.
router.post(
  "/login",
  passport.authenticate("local", {
    failureFlash: true,
    failureRedirect: "/login"
  }),
  authController.login
);

// Route for Logout
router.get("/logout", authController.logout);

module.exports = router;
