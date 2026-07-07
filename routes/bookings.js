const express = require("express");
// mergeParams: true is used to access path parameters (like :id) from parent routers,
// but since this router is mounted at "/" in app.js, we don't strictly need it.
// We will still include it as it's standard best practice in Express router nesting.
const router = express.Router({ mergeParams: true });
const bookingsController = require("../controllers/bookings");
const catchAsync = require("../utils/catchAsync");
const { isLoggedIn } = require("../middleware/auth");

// Route to book a property (Create Booking)
router.post("/listings/:id/bookings", isLoggedIn, catchAsync(bookingsController.createBooking));

// Route to cancel a booking (Update status to cancelled)
router.put("/bookings/:id/cancel", isLoggedIn, catchAsync(bookingsController.cancelBooking));

module.exports = router;
