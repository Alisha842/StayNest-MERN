const Listing = require("../models/listing");
const Review = require("../models/review");

// Middleware to verify if the user is authenticated
const isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    // Store the original URL the user was trying to access so we can redirect them back after login
    req.session.returnTo = req.originalUrl;
    req.flash("error", "You must be signed in first!");
    return res.redirect("/login");
  }
  next();
};

// Middleware to verify if the logged-in user is a Host
const isHost = (req, res, next) => {
  if (!req.user || req.user.role !== "host") {
    req.flash("error", "You do not have permission to perform this action! Only hosts can list/edit properties.");
    return res.redirect("/");
  }
  next();
};

// Middleware to verify if the logged-in user is the owner (Host) of the listing
const isListingOwner = async (req, res, next) => {
  try {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    
    if (!listing) {
      req.flash("error", "Listing not found!");
      return res.redirect("/listings");
    }
    
    // Check if the current user is the owner of the listing
    if (!listing.host.equals(req.user._id)) {
      req.flash("error", "You do not have permission to edit or delete this listing!");
      return res.redirect(`/listings/${id}`);
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

// Middleware to verify if the logged-in user is the author of the review
const isReviewAuthor = async (req, res, next) => {
  try {
    const { id, reviewId } = req.params; // id is Listing ID, reviewId is Review ID
    const review = await Review.findById(reviewId);

    if (!review) {
      req.flash("error", "Review not found!");
      return res.redirect(`/listings/${id}`);
    }

    // Check if the current user is the author of the review
    if (!review.author.equals(req.user._id)) {
      req.flash("error", "You do not have permission to modify this review!");
      return res.redirect(`/listings/${id}`);
    }

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  isLoggedIn,
  isHost,
  isListingOwner,
  isReviewAuthor
};
