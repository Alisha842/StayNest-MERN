const User = require("../models/user");

// Render the Signup Form
const renderSignup = (req, res) => {
  res.render("users/signup");
};

// Handle Signup Logic
const signup = async (req, res, next) => {
  try {
    const { username, email, password, role, bio } = req.body;
    
    // Create a new User instance with form data (excluding password)
    const user = new User({ username, email, role, bio });
    
    // Register the user using Passport Local Mongoose (handles password hashing automatically)
    const registeredUser = await User.register(user, password);
    
    // Automatically log the user in after successful registration
    req.login(registeredUser, (err) => {
      if (err) return next(err);
      req.flash("success", "Welcome to StayNest! Your account has been created.");
      res.redirect("/listings");
    });
  } catch (error) {
    req.flash("error", error.message);
    res.redirect("/signup");
  }
};

// Render the Login Form
const renderLogin = (req, res) => {
  res.render("users/login");
};

// Handle Login Success Redirection
const login = (req, res) => {
  req.flash("success", `Welcome back, ${req.user.username}!`);
  
  // Redirect to the page they were trying to access before login, or fallback to listings
  const redirectUrl = req.session.returnTo || "/listings";
  delete req.session.returnTo; // Clean up the session object
  
  res.redirect(redirectUrl);
};

// Handle Logout Logic
const logout = (req, res, next) => {
  // Modern Passport requires a callback function for req.logout()
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.flash("success", "You have logged out successfully. Goodbye!");
    res.redirect("/listings");
  });
};

module.exports = {
  renderSignup,
  signup,
  renderLogin,
  login,
  logout
};
