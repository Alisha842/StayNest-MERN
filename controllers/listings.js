const Listing = require("../models/listing");
const Review = require("../models/review");

// Display all listings (with search, filter, sort, and pagination)
const index = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 8; // Number of listings per page
  const skip = (page - 1) * limit;

  // Build the Mongoose filter query
  const query = {};

  // 1. Search by City (Case-insensitive regex)
  if (req.query.search) {
    query["location.city"] = { $regex: req.query.search.trim(), $options: "i" };
  }

  // 2. Filter by Category
  if (req.query.category) {
    query.category = req.query.category;
  }

  // Build the Mongoose sort query
  const sort = {};
  const sortOption = req.query.sort;

  if (sortOption === "price_asc") {
    sort.price = 1; // Price: Low to High
  } else if (sortOption === "price_desc") {
    sort.price = -1; // Price: High to Low
  } else if (sortOption === "rating") {
    sort.averageRating = -1; // Top Rated
  } else {
    sort._id = -1; // Newest (by MongoDB ObjectID timestamp)
  }

  try {
    // Count total documents matching filters for pagination calculation
    const totalListings = await Listing.countDocuments(query);
    const totalPages = Math.ceil(totalListings / limit);

    // Fetch matching listings
    const listings = await Listing.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit);

    // Render index page, passing query parameters to preserve search/filter states in pagination links
    res.render("listings/index", {
      listings,
      currentPage: page,
      totalPages,
      searchVal: req.query.search || "",
      categoryVal: req.query.category || "",
      sortVal: req.query.sort || ""
    });
  } catch (error) {
    req.flash("error", "Error loading listings: " + error.message);
    res.redirect("/");
  }
};

// Render form to create a new listing
const renderNewForm = (req, res) => {
  res.render("listings/new");
};

// Handle creation of a new listing
const createListing = async (req, res) => {
  try {
    const { title, description, price, city, state, country, category, maxGuests, amenities } = req.body;

    // Create the listing instance
    const newListing = new Listing({
      title,
      description,
      price: parseFloat(price),
      category,
      maxGuests: parseInt(maxGuests),
      location: {
        city,
        state,
        country
      },
      host: req.user._id // Associate current logged in user as Host
    });

    // Parse amenities from comma-separated string into an array
    if (amenities && amenities.trim() !== "") {
      newListing.amenities = amenities.split(",").map(item => item.trim()).filter(item => item !== "");
    }

    // Capture uploaded files from Multer
    if (req.files && req.files.length > 0) {
      newListing.images = req.files.map(file => `/uploads/${file.filename}`);
    } else {
      // Fallback default listing image if none uploaded
      newListing.images = ["/uploads/default-property.jpg"];
    }

    await newListing.save();
    req.flash("success", "Successfully created a new listing!");
    res.redirect(`/listings/${newListing._id}`);
  } catch (error) {
    req.flash("error", "Error creating listing: " + error.message);
    res.redirect("/listings/new");
  }
};

// Show detail page for a single listing
const showListing = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Populate Host details and Reviews (with Review authors populated nestedly)
    const listing = await Listing.findById(id)
      .populate("host", "username email profilePic bio")
      .populate({
        path: "reviews",
        populate: {
          path: "author",
          select: "username profilePic"
        }
      });

    if (!listing) {
      req.flash("error", "The listing you are looking for does not exist!");
      return res.redirect("/listings");
    }

    res.render("listings/show", { listing });
  } catch (error) {
    req.flash("error", "Error displaying listing: " + error.message);
    res.redirect("/listings");
  }
};

// Render edit form for a listing
const renderEditForm = async (req, res) => {
  try {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
      req.flash("error", "Listing not found!");
      return res.redirect("/listings");
    }
    res.render("listings/edit", { listing });
  } catch (error) {
    req.flash("error", "Error loading edit form: " + error.message);
    res.redirect("/listings");
  }
};

// Handle listing updates
const updateListing = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, price, city, state, country, category, maxGuests, amenities } = req.body;

    const listing = await Listing.findById(id);
    if (!listing) {
      req.flash("error", "Listing not found!");
      return res.redirect("/listings");
    }

    // Update details
    listing.title = title;
    listing.description = description;
    listing.price = parseFloat(price);
    listing.category = category;
    listing.maxGuests = parseInt(maxGuests);
    listing.location = { city, state, country };

    // Update amenities
    if (amenities) {
      listing.amenities = amenities.split(",").map(item => item.trim()).filter(item => item !== "");
    } else {
      listing.amenities = [];
    }

    // Replace images if new ones are uploaded
    if (req.files && req.files.length > 0) {
      listing.images = req.files.map(file => `/uploads/${file.filename}`);
    }

    await listing.save();
    req.flash("success", "Listing updated successfully!");
    res.redirect(`/listings/${id}`);
  } catch (error) {
    req.flash("error", "Error updating listing: " + error.message);
    res.redirect(`/listings/${req.params.id}/edit`);
  }
};

// Handle listing deletion
const destroyListing = async (req, res) => {
  try {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    
    if (!listing) {
      req.flash("error", "Listing not found!");
      return res.redirect("/listings");
    }

    // Remove all associated review documents from database
    if (listing.reviews && listing.reviews.length > 0) {
      await Review.deleteMany({ _id: { $in: listing.reviews } });
    }

    // Remove the listing itself
    await Listing.findByIdAndDelete(id);

    req.flash("success", "Listing and its reviews deleted successfully!");
    res.redirect("/listings");
  } catch (error) {
    req.flash("error", "Error deleting listing: " + error.message);
    res.redirect("/listings");
  }
};

module.exports = {
  index,
  renderNewForm,
  createListing,
  showListing,
  renderEditForm,
  updateListing,
  destroyListing
};
