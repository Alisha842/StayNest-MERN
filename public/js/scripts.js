// StayNest Client-side Scripts

document.addEventListener("DOMContentLoaded", () => {
  // Setup Dynamic Booking Price Calculator
  setupPriceCalculator();
});

function setupPriceCalculator() {
  const checkInInput = document.getElementById("checkIn");
  const checkOutInput = document.getElementById("checkOut");
  const priceDetails = document.getElementById("priceDetails");

  // Exit if booking inputs do not exist on the current page
  if (!checkInInput || !checkOutInput || !priceDetails) return;

  const basePriceVal = parseFloat(document.getElementById("basePrice").value);
  const numDaysSpan = document.getElementById("numDays");
  const subTotalSpan = document.getElementById("subTotal");
  const cleaningFeeSpan = document.getElementById("cleaningFee");
  const gstSpan = document.getElementById("gst");
  const grandTotalSpan = document.getElementById("grandTotal");

  const calculatePrice = () => {
    const checkInDateStr = checkInInput.value;
    const checkOutDateStr = checkOutInput.value;

    if (checkInDateStr && checkOutDateStr) {
      const checkInDate = new Date(checkInDateStr);
      const checkOutDate = new Date(checkOutDateStr);

      // Reset time portion to compare dates correctly
      checkInDate.setHours(0, 0, 0, 0);
      checkOutDate.setHours(0, 0, 0, 0);

      // Calculate difference in milliseconds
      const timeDiff = checkOutDate.getTime() - checkInDate.getTime();

      if (timeDiff > 0) {
        // Convert time difference to days
        const numDays = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

        // Calculation variables
        const subTotal = numDays * basePriceVal;
        const cleaningFee = Math.round(basePriceVal * 0.15); // 15% of nightly price as cleaning fee
        const gst = Math.round((subTotal + cleaningFee) * 0.18); // 18% GST in India
        const grandTotal = subTotal + cleaningFee + gst;

        // Populate display
        numDaysSpan.textContent = numDays;
        subTotalSpan.textContent = `₹${subTotal.toLocaleString("en-IN")}`;
        cleaningFeeSpan.textContent = `₹${cleaningFee.toLocaleString("en-IN")}`;
        gstSpan.textContent = `₹${gst.toLocaleString("en-IN")}`;
        grandTotalSpan.textContent = `₹${grandTotal.toLocaleString("en-IN")}`;

        // Show price breakdown card
        priceDetails.classList.remove("d-none");
      } else {
        // Hide price details if checkout date is before or equal to checkin
        priceDetails.classList.add("d-none");
      }
    } else {
      // Hide price details if dates are incomplete
      priceDetails.classList.add("d-none");
    }
  };

  // Add event listeners to trigger calculation on input changes
  checkInInput.addEventListener("change", () => {
    // Prevent check-out date from being before check-in date
    checkOutInput.min = checkInInput.value;
    calculatePrice();
  });

  checkOutInput.addEventListener("change", calculatePrice);
}
