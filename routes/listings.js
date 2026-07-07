const express = require("express");
const router = express.Router();
const listingsController = require("../controllers/listings");
const catchAsync = require("../utils/catchAsync");
const { isLoggedIn, isHost, isListingOwner } = require("../middleware/auth");
const upload = require("../middleware/upload");

// Route for browsing all properties (Index)
router.get("/", catchAsync(listingsController.index));

// Route to render the 'Create New' form (New)
router.get("/new", isLoggedIn, isHost, listingsController.renderNewForm);

// Route to create a new property listing (Create)
// Allows uploading up to 5 listing images locally
router.post(
  "/",
  isLoggedIn,
  isHost,
  upload.array("images", 5),
  catchAsync(listingsController.createListing)
);

// Route to show detailed information for a listing (Show)
router.get("/:id", catchAsync(listingsController.showListing));

// Route to render the editing form for a listing (Edit)
router.get("/:id/edit", isLoggedIn, isListingOwner, catchAsync(listingsController.renderEditForm));

// Route to save listing edits (Update)
router.put(
  "/:id",
  isLoggedIn,
  isListingOwner,
  upload.array("images", 5),
  catchAsync(listingsController.updateListing)
);

// Route to remove a listing (Delete)
router.delete("/:id", isLoggedIn, isListingOwner, catchAsync(listingsController.destroyListing));

module.exports = router;
