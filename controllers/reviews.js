const Listing = require("../models/listing");
const Review = require("../models/review");

// Helper function to calculate and update average rating for a listing
const updateListingAverageRating = async (listingId) => {
  // Fetch listing with all reviews populated
  const listing = await Listing.findById(listingId).populate("reviews");
  
  if (!listing) return;

  if (listing.reviews.length === 0) {
    listing.averageRating = 0;
  } else {
    let totalRating = 0;
    // Simple, readable loop to sum up review ratings
    for (let review of listing.reviews) {
      totalRating += review.rating;
    }
    listing.averageRating = totalRating / listing.reviews.length;
  }

  await listing.save();
};

// Create a new Review
const createReview = async (req, res) => {
  try {
    const { id } = req.params; // Listing ID
    const { rating, comment } = req.body;

    const listing = await Listing.findById(id);
    if (!listing) {
      req.flash("error", "Listing not found!");
      return res.redirect("/listings");
    }

    // Check if user is the host (hosts cannot review their own listings)
    if (listing.host.equals(req.user._id)) {
      req.flash("error", "You cannot review your own listing!");
      return res.redirect(`/listings/${id}`);
    }

    // Create and save new review
    const newReview = new Review({
      rating: parseInt(rating),
      comment,
      author: req.user._id,
      listing: id
    });
    await newReview.save();

    // Push review reference to listing and save
    listing.reviews.push(newReview._id);
    await listing.save();

    // Update the average rating calculation
    await updateListingAverageRating(id);

    req.flash("success", "Review added successfully!");
    res.redirect(`/listings/${id}`);
  } catch (error) {
    req.flash("error", "Error adding review: " + error.message);
    res.redirect(`/listings/${req.params.id}`);
  }
};

// Update an existing Review
const updateReview = async (req, res) => {
  try {
    const { id, reviewId } = req.params; // id = Listing ID, reviewId = Review ID
    const { rating, comment } = req.body;

    const review = await Review.findById(reviewId);
    if (!review) {
      req.flash("error", "Review not found!");
      return res.redirect(`/listings/${id}`);
    }

    // Update fields
    review.rating = parseInt(rating);
    review.comment = comment;
    await review.save();

    // Recalculate average rating for the listing
    await updateListingAverageRating(id);

    req.flash("success", "Review updated successfully!");
    res.redirect(`/listings/${id}`);
  } catch (error) {
    req.flash("error", "Error updating review: " + error.message);
    res.redirect(`/listings/${req.params.id}`);
  }
};

// Delete a Review
const destroyReview = async (req, res) => {
  try {
    const { id, reviewId } = req.params;

    // Pull review reference from the Listing's reviews array
    await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });

    // Delete the Review document from DB
    await Review.findByIdAndDelete(reviewId);

    // Recalculate average rating for the listing
    await updateListingAverageRating(id);

    req.flash("success", "Review deleted successfully!");
    res.redirect(`/listings/${id}`);
  } catch (error) {
    req.flash("error", "Error deleting review: " + error.message);
    res.redirect(`/listings/${req.params.id}`);
  }
};

module.exports = {
  createReview,
  updateReview,
  destroyReview
};
