const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const passportLocalMongoose = require("passport-local-mongoose");

const userSchema = new Schema({
  email: {
    type: String,
    required: true,
    unique: true
  },
  role: {
    type: String,
    enum: ["user", "host"],
    default: "user"
  },
  profilePic: {
    type: String,
    default: "/uploads/default-avatar.svg" // Default avatar if user doesn't upload one
  },
  bio: {
    type: String,
    default: ""
  },
  wishlist: [
    {
      type: Schema.Types.ObjectId,
      ref: "Listing"
    }
  ]
});

// passport-local-mongoose automatically adds username, hash, and salt fields,
// and handles password serialization/deserialization.
userSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model("User", userSchema);
