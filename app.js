// Load environment variables from .env file
require("dotenv").config();

const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const methodOverride = require("method-override");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");

// Import Database connection configuration
const connectDB = require("./config/db");

// Import Custom Error utilities
const ExpressError = require("./utils/ExpressError");
const catchAsync = require("./utils/catchAsync");

// Import Mongoose Models
const User = require("./models/user");
const Listing = require("./models/listing");

// Initialize Express App
const app = express();

// Connect to MongoDB Database
connectDB();

// Setup EJS and EJS Mate layout engines
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Body parsing middlewares (for URL-encoded form data and JSON)
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Enable Method Override (to support PUT, PATCH, DELETE in HTML forms via _method query param)
app.use(methodOverride("_method"));

// Serve static files (CSS, JS, images) from the public directory
app.use(express.static(path.join(__dirname, "public")));

// Parse cookies with secret signature
app.use(cookieParser(process.env.SESSION_SECRET || "fallbacksessionsecretkey"));

// Helmet middleware for basic web security headers
// Disabling contentSecurityPolicy because we load external Bootstrap & Icon CDNs,
// which keeps our security settings simple and easy to understand for interviews.
app.use(helmet({ contentSecurityPolicy: false }));

// Express Session Configuration
const sessionConfig = {
  name: "staynest.session", // Custom session cookie name
  secret: process.env.SESSION_SECRET || "fallbacksessionsecretkey",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true, // Prevents client-side scripts from reading the cookie
    expires: Date.now() + 1000 * 60 * 60 * 24 * 7, // 1 week in milliseconds
    maxAge: 1000 * 60 * 60 * 24 * 7,
  }
};
app.use(session(sessionConfig));

// Connect Flash middleware for flash message alerts
app.use(flash());

// Initialize Passport and Passport session support for authentication
app.use(passport.initialize());
app.use(passport.session());

// Configure Passport to use local strategy with the User model
passport.use(new LocalStrategy(User.authenticate()));

// Tell Passport how to store and retrieve user data in the session
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Global Middleware to make variables available in all EJS templates
app.use((req, res, next) => {
  res.locals.currentUser = req.user; // Contains logged in user object, if any
  res.locals.success = req.flash("success"); // Success notifications
  res.locals.error = req.flash("error"); // Error notifications
  next();
});

// Import Router modules
const authRoutes = require("./routes/auth");
const listingRoutes = require("./routes/listings");
const bookingRoutes = require("./routes/bookings");
const reviewRoutes = require("./routes/reviews");
const userRoutes = require("./routes/users");

// Register Route Mountpoints
app.use("/", authRoutes);
app.use("/listings", listingRoutes);
app.use("/", bookingRoutes); // Mounts bookings (cancellation, etc.)
app.use("/listings/:id/reviews", reviewRoutes); // Nested reviews route
app.use("/users", userRoutes); // Profiles and dashboards

// Home Page Route
app.get("/", catchAsync(async (req, res) => {
  // Fetch up to 8 listing documents to show on the homepage
  const listings = await Listing.find({}).limit(8);
  res.render("home", { listings });
}));

// Route handler for any unmatched paths (404 Error)
app.all("*", (req, res, next) => {
  next(new ExpressError("Page Not Found", 404));
});

// Global Express Error Handling Middleware
app.use((err, req, res, next) => {
  const { statusCode = 500 } = err;
  if (!err.message) {
    err.message = "Oh No, Something Went Wrong!";
  }
  // Renders views/error.ejs and passes the error details to it
  res.status(statusCode).render("error", { err });
});

// Define and start the Express server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`StayNest Server is running on port ${PORT}`);
});
