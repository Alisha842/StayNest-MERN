// StayNest Database Seeding Script
// Run: node seeds/index.js

const mongoose = require("mongoose");
const User = require("../models/user");
const Listing = require("../models/listing");
const Review = require("../models/review");
const Booking = require("../models/booking");

// Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/staynest")
  .then(() => console.log("Database connected for seeding..."))
  .catch(err => console.error("Database connection error:", err));

// High-quality mock properties
const mockListingsData = [
  {
    title: "Luxury Beachfront Villa with Ocean Views",
    description: "Relax at this beautiful beachfront villa. Enjoy stunning sunrise views, private beach access, and a spacious deck. Perfect for family vacations and peaceful getaways.",
    images: ["https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80"],
    price: 18500,
    category: "Beachfront",
    maxGuests: 6,
    location: { city: "Goa", state: "Goa", country: "India" },
    amenities: ["WiFi", "Kitchen", "AC", "Private Beach Access", "Swimming Pool", "Parking"]
  },
  {
    title: "Cozy Pine Cabin in the Mountains",
    description: "Escape to the woods in this rustic cabin. Features a stone fireplace, private hot tub, and beautiful views of the forest. Great for couples looking for a cozy retreat.",
    images: ["https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80"],
    price: 8200,
    category: "Cabins",
    maxGuests: 3,
    location: { city: "Manali", state: "Himachal Pradesh", country: "India" },
    amenities: ["Fireplace", "Hot Tub", "WiFi", "Mountain View", "Kitchen", "AC"]
  },
  {
    title: "Modern Apartment in Heart of Downtown",
    description: "Stay in this sleek, modern apartment right in the center of the city. Walking distance to popular restaurants, shopping districts, and metro stations.",
    images: ["https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80"],
    price: 4500,
    category: "Trending",
    maxGuests: 2,
    location: { city: "Mumbai", state: "Maharashtra", country: "India" },
    amenities: ["WiFi", "AC", "Kitchen", "Elevator", "Gym Access", "City Skyline View"]
  },
  {
    title: "Heritage Organic Farm Stay",
    description: "Experience farm life at this organic agricultural estate. Enjoy farm-to-table breakfast, animal feeding sessions, and beautiful nature walks around the orchards.",
    images: ["https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80"],
    price: 6000,
    category: "Farms",
    maxGuests: 4,
    location: { city: "Mysore", state: "Karnataka", country: "India" },
    amenities: ["Organic Breakfast", "WiFi", "Pet Friendly", "Kitchen", "Parking", "Nature Trails"]
  },
  {
    title: "Ultra-Luxury Villa with Private Infinity Pool",
    description: "Indulge in pure luxury. This contemporary villa features private infinity pool, a personal chef service, designer furniture, and spectacular panoramic vistas.",
    images: ["https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80"],
    price: 32000,
    category: "Villas",
    maxGuests: 8,
    location: { city: "Alibaug", state: "Maharashtra", country: "India" },
    amenities: ["Infinity Pool", "Personal Chef", "WiFi", "AC", "Kitchen", "Barbecue Grill", "Parking"]
  },
  {
    title: "16th-Century Heritage Fort Stay",
    description: "Live like royalty in a beautifully restored historic fort. Features antique architecture, royal suites, courtyards, and traditional hospitality experience.",
    images: ["https://images.unsplash.com/photo-1585543805890-6051f7829f98?auto=format&fit=crop&w=800&q=80"],
    price: 22000,
    category: "Castles",
    maxGuests: 4,
    location: { city: "Jaipur", state: "Rajasthan", country: "India" },
    amenities: ["Royal Court Access", "WiFi", "AC", "Restaurant On-site", "Free Breakfast", "Parking"]
  },
  {
    title: "Cliffside Mansion with Private Pool",
    description: "Perched on a cliff, this massive mansion features a gigantic pool, billiard room, private home theater, and unparalleled sunset views of the coastline.",
    images: ["https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80"],
    price: 45000,
    category: "Mansions",
    maxGuests: 12,
    location: { city: "Goa", state: "Goa", country: "India" },
    amenities: ["Billiard Table", "Infinity Pool", "Home Theater", "WiFi", "AC", "Kitchen", "Elevator"]
  },
  {
    title: "Charming Cabin Near Whispering River",
    description: "Quiet cabin located next to a rushing stream. Listen to the sound of flowing water, sit around the bonfire pit, and stargaze on the open deck.",
    images: ["https://images.unsplash.com/photo-1449034446853-66c86144b0ad?auto=format&fit=crop&w=800&q=80"],
    price: 7500,
    category: "Cabins",
    maxGuests: 4,
    location: { city: "Ooty", state: "Tamil Nadu", country: "India" },
    amenities: ["Bonfire Pit", "River Access", "WiFi", "Kitchen", "Mountain View", "Parking"]
  }
];

const seedDB = async () => {
  try {
    // 1. Clear existing database collections
    await User.deleteMany({});
    await Listing.deleteMany({});
    await Review.deleteMany({});
    await Booking.deleteMany({});
    console.log("Database cleared.");

    // 2. Create and Register default Host Account (password: host123)
    const hostUser = new User({
      username: "john_host",
      email: "john@staynest.com",
      role: "host",
      bio: "Travel lover, builder, and host who loves sharing beautiful spaces with guests.",
      profilePic: "/uploads/default-avatar.png"
    });
    const registeredHost = await User.register(hostUser, "host123");
    console.log("Host registered successfully.");

    // 3. Create and Register default Guest Account (password: guest123)
    const guestUser = new User({
      username: "jane_guest",
      email: "jane@staynest.com",
      role: "user",
      bio: "Avid explorer and photographer. Always searching for cozy mountain cabins and sea views.",
      profilePic: "/uploads/default-avatar.png"
    });
    const registeredGuest = await User.register(guestUser, "guest123");
    console.log("Guest registered successfully.");

    // 4. Seed property listings owned by the Host
    for (let data of mockListingsData) {
      const listing = new Listing({
        ...data,
        host: registeredHost._id
      });
      await listing.save();
    }
    console.log("Mock Listings seeded successfully.");
    console.log("Seeding process completed!");
    process.exit(0);

  } catch (error) {
    console.error("Error during seeding process:", error);
    process.exit(1);
  }
};

// Execute seeding
seedDB();
