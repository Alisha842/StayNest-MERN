const express = require("express");
const router = express.Router();
const usersController = require("../controllers/users");
const catchAsync = require("../utils/catchAsync");
const { isLoggedIn, isHost } = require("../middleware/auth");
const upload = require("../middleware/upload");

// Route to render the user profile page
router.get("/profile", isLoggedIn, catchAsync(usersController.renderProfile));

// Route to handle profile updates (bio and avatar photo)
router.post(
  "/profile/edit",
  isLoggedIn,
  upload.single("profilePic"),
  catchAsync(usersController.updateProfile)
);

// Route to handle wishlist toggling (Add/Remove)
router.post("/wishlist/:listingId", isLoggedIn, catchAsync(usersController.toggleWishlist));

// Route to render the Host Dashboard (listings and received bookings)
router.get("/dashboard", isLoggedIn, isHost, catchAsync(usersController.renderHostDashboard));

module.exports = router;
