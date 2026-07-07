const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const listingSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  // Array of local image URLs stored in /uploads
  images: [
    {
      type: String
    }
  ],
  price: {
    type: Number,
    required: true,
    min: 0
  },
  location: {
    city: {
      type: String,
      required: true,
      trim: true
    },
    state: {
      type: String,
      trim: true
    },
    country: {
      type: String,
      required: true,
      trim: true
    }
  },
  category: {
    type: String,
    required: true,
    enum: ["Beachfront", "Cabins", "Trending", "Farms", "Villas", "Castles", "Pools", "Mansions"],
    default: "Trending"
  },
  maxGuests: {
    type: Number,
    required: true,
    min: 1
  },
  amenities: [
    {
      type: String
    }
  ],
  // Reference to the Host who created this listing
  host: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  // Reference array to Reviews associated with this listing
  reviews: [
    {
      type: Schema.Types.ObjectId,
      ref: "Review"
    }
  ],
  averageRating: {
    type: Number,
    default: 0
  }
});

module.exports = mongoose.model("Listing", listingSchema);
