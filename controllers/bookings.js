const Booking = require("../models/booking");
const Listing = require("../models/listing");

// Create a new Booking
const createBooking = async (req, res) => {
  try {
    const { id } = req.params; // Listing ID
    const { checkIn, checkOut, guests } = req.body;

    // Validate date inputs
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to compare only dates

    if (checkInDate < today) {
      req.flash("error", "Check-in date cannot be in the past!");
      return res.redirect(`/listings/${id}`);
    }

    if (checkOutDate <= checkInDate) {
      req.flash("error", "Check-out date must be after the check-in date!");
      return res.redirect(`/listings/${id}`);
    }

    // 1. Check for overlapping bookings (preventing double bookings)
    // Overlap exists if: (Existing_CheckIn < Selected_CheckOut) AND (Existing_CheckOut > Selected_CheckIn)
    const conflictingBooking = await Booking.findOne({
      listing: id,
      status: "confirmed", // Only check active, confirmed bookings
      checkIn: { $lt: checkOutDate },
      checkOut: { $gt: checkInDate }
    });

    if (conflictingBooking) {
      req.flash("error", "These dates are already booked! Please select different check-in/checkout dates.");
      return res.redirect(`/listings/${id}`);
    }

    // 2. Fetch listing to get price
    const listing = await Listing.findById(id);
    if (!listing) {
      req.flash("error", "Listing not found!");
      return res.redirect("/listings");
    }

    // 3. Perform price calculations
    const timeDiff = checkOutDate.getTime() - checkInDate.getTime();
    const numDays = Math.ceil(timeDiff / (1000 * 60 * 60 * 24)); // Days conversion

    const pricePerNight = listing.price;
    const subTotal = numDays * pricePerNight;
    const cleaningFee = Math.round(pricePerNight * 0.15); // 15% of one night as cleaning fee
    const gst = Math.round((subTotal + cleaningFee) * 0.18); // 18% GST
    const grandTotal = subTotal + cleaningFee + gst;

    // 4. Save the new booking
    const newBooking = new Booking({
      listing: id,
      user: req.user._id,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      guests: parseInt(guests),
      numDays,
      pricePerNight,
      cleaningFee,
      gst,
      grandTotal,
      status: "confirmed"
    });

    await newBooking.save();

    req.flash("success", "Congratulations! Your booking has been confirmed.");
    res.redirect("/users/profile"); // Redirect to guest profile to see booking history
  } catch (error) {
    req.flash("error", "Error creating booking: " + error.message);
    res.redirect(`/listings/${req.params.id}`);
  }
};

// Cancel an existing booking
const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params; // Booking ID
    const booking = await Booking.findById(id).populate("listing");

    if (!booking) {
      req.flash("error", "Booking not found!");
      return res.redirect("/");
    }

    // Authorization check: Only the guest who booked OR the listing host can cancel the booking
    const isGuest = booking.user.equals(req.user._id);
    const isHost = booking.listing.host.equals(req.user._id);

    if (!isGuest && !isHost) {
      req.flash("error", "You do not have permission to cancel this booking!");
      return res.redirect("/");
    }

    // Update booking status to cancelled
    booking.status = "cancelled";
    await booking.save();

    req.flash("success", "Booking has been cancelled successfully.");
    
    // Redirect back to profile page or host dashboard based on role
    if (req.user.role === "host" && isHost) {
      res.redirect("/users/dashboard");
    } else {
      res.redirect("/users/profile");
    }
  } catch (error) {
    req.flash("error", "Error cancelling booking: " + error.message);
    res.redirect("/users/profile");
  }
};

module.exports = {
  createBooking,
  cancelBooking
};
