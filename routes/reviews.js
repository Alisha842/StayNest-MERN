const express = require("express");
// mergeParams: true is critical here because it allows us to access the ":id" param (Listing ID)
// from the parent router mount path "/listings/:id/reviews" defined in app.js.
const router = express.Router({ mergeParams: true });
const reviewsController = require("../controllers/reviews");
const catchAsync = require("../utils/catchAsync");
const { isLoggedIn, isReviewAuthor } = require("../middleware/auth");

// Route to add a review to a listing (Create)
router.post("/", isLoggedIn, catchAsync(reviewsController.createReview));

// Route to update a review (Update)
router.put("/:reviewId", isLoggedIn, isReviewAuthor, catchAsync(reviewsController.updateReview));

// Route to delete a review (Delete)
router.delete("/:reviewId", isLoggedIn, isReviewAuthor, catchAsync(reviewsController.destroyReview));

module.exports = router;
