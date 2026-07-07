const User = require("../models/user");
const Booking = require("../models/booking");
const Listing = require("../models/listing");

// Render User Profile Page (shows details, booking history, wishlist, and hosted properties)
const renderProfile = async (req, res) => {
  try {
    // Populate the user's wishlist listings
    const user = await User.findById(req.user._id).populate("wishlist");
    
    // Find all bookings made by the current user
    const bookings = await Booking.find({ user: req.user._id })
      .populate("listing")
      .sort({ createdAt: -1 }); // Show newest bookings first

    // Find listings hosted by this user
    let hostedListings = [];
    if (user.role === "host") {
      hostedListings = await Listing.find({ host: req.user._id });
    }

    res.render("users/profile", {
      profileUser: user,
      bookings,
      hostedListings
    });
  } catch (error) {
    req.flash("error", "Error loading profile: " + error.message);
    res.redirect("/");
  }
};

// Handle profile updates (bio and profile picture upload)
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      req.flash("error", "User not found!");
      return res.redirect("/");
    }

    // Update bio
    user.bio = req.body.bio || "";

    // Check if a profile image was uploaded via Multer
    if (req.file) {
      user.profilePic = `/uploads/${req.file.filename}`;
    }

    await user.save();
    req.flash("success", "Profile updated successfully!");
    res.redirect("/users/profile");
  } catch (error) {
    req.flash("error", "Error updating profile: " + error.message);
    res.redirect("/users/profile");
  }
};

// Toggle Listing in User's Wishlist (Add/Remove)
const toggleWishlist = async (req, res) => {
  try {
    const { listingId } = req.params;
    const user = await User.findById(req.user._id);

    if (!user) {
      req.flash("error", "You must be signed in to manage your wishlist.");
      return res.redirect("/login");
    }

    // Check if listing is already wishlisted
    const index = user.wishlist.indexOf(listingId);
    if (index > -1) {
      // Already in wishlist, remove it
      user.wishlist.splice(index, 1);
      req.flash("success", "Removed from wishlist!");
    } else {
      // Not in wishlist, add it
      user.wishlist.push(listingId);
      req.flash("success", "Added to wishlist!");
    }

    await user.save();
    // Redirect back to the page the user clicked from, or default to listings
    res.redirect("back");
  } catch (error) {
    req.flash("error", "Error managing wishlist: " + error.message);
    res.redirect("/listings");
  }
};

// Render Host Dashboard (shows host's listings and bookings received from guests)
const renderHostDashboard = async (req, res) => {
  try {
    // Find all listings hosted by the current user
    const listings = await Listing.find({ host: req.user._id }).sort({ _id: -1 });

    // Collect all listing IDs hosted by the user
    const listingIds = [];
    for (let listing of listings) {
      listingIds.push(listing._id);
    }

    // Find all bookings matching those listing IDs
    const bookings = await Booking.find({ listing: { $in: listingIds } })
      .populate("listing")
      .populate("user", "username email profilePic")
      .sort({ createdAt: -1 }); // Show newest bookings first

    res.render("users/dashboard", {
      listings,
      bookings
    });
  } catch (error) {
    req.flash("error", "Error loading host dashboard: " + error.message);
    res.redirect("/");
  }
};

module.exports = {
  renderProfile,
  updateProfile,
  toggleWishlist,
  renderHostDashboard
};
