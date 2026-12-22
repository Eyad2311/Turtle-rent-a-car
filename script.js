function validateContactForm() {
    var name = document.getElementById("contactName").value.trim();
    var email = document.getElementById("contactEmail").value.trim();
    var message = document.getElementById("contactMessage").value.trim();
    var subject = document.getElementById("contactSubject").value;
    var feedback = document.getElementById("contactFeedback");

    // 1. Check Full Name
    if (name === "") {
        feedback.style.color = "red";
        feedback.innerHTML = "Please enter your full name.";
        return false;
    }

    // 2. Check Email
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
        feedback.style.color = "red";
        feedback.innerHTML = "Please enter a valid email address.";
        return false;
    }


    // 3. Check Subject dropdown
    if (subject === "") {
        feedback.style.color = "red";
        feedback.innerHTML = "Please choose a subject.";
        return false;
    }

    // 4. Check Message length
    if (message.length < 10) {
        feedback.style.color = "red";
        feedback.innerHTML = "Your message must be at least 10 characters long.";
        return false;
    }

    feedback.style.color = "green";
    feedback.innerHTML = "Thank you, " + name + "! Your message has been sent.";
    document.getElementById("contact-form").reset();
    return false;
}

/*===============================
         Booking page
=================================*/

// Helper: clear all inline error messages
function clearBookingErrors() {
    var errorIds = [
        "nameError",
        "phoneError",
        "emailError",
        "dateError",
        "locationError",
        "carClassError",
        "daysError",
        "paymentError"
    ];
    for (var i = 0; i < errorIds.length; i++) {
        document.getElementById(errorIds[i]).innerHTML = "";
    }
}

// 1. Update Daily Price live when car class changes
function updateDailyPrice() {
    var carClassSelect = document.getElementById("carClass");
    var display = document.getElementById("dailyPriceDisplay");
    var price = parseFloat(carClassSelect.value);

    if (isNaN(price)) {
        display.innerHTML = "Daily Price: <strong>0.00 &#8378;</strong>";
    } else {
        display.innerHTML = "Daily Price: <strong>" + price.toFixed(2) + " &#8378;</strong>";
    }
}

// 2. Validate every field using JavaScript
function validateBookingForm() {
    clearBookingErrors();
    var isValid = true;

    // Full name: required
    var fullName = document.getElementById("fullName").value.trim();
    if (fullName === "") {
        document.getElementById("nameError").innerHTML = "Please enter your full name.";
        isValid = false;
    }

    // Phone number: digits only, exactly 11 digits
    var phone = document.getElementById("phone").value.trim();
    var phonePattern = /^\d{11}$/;
    if (!phonePattern.test(phone)) {
        document.getElementById("phoneError").innerHTML = "Phone number must be exactly 11 digits (e.g., 05331234567).";
        isValid = false;
    }

    // Email: required, valid format
    var email = document.getElementById("email").value.trim();
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
        document.getElementById("emailError").innerHTML = "Please enter a valid email address.";
        isValid = false;
    }

    // Pick-up date: required, must not be in the past
    var pickupDate = document.getElementById("pickupDate").value;
    if (pickupDate === "") {
        document.getElementById("dateError").innerHTML = "Please choose a pick-up date.";
        isValid = false;
    } else {
        var today = new Date();
        today.setHours(0, 0, 0, 0);
        var chosenDate = new Date(pickupDate + "T00:00:00");
        if (chosenDate < today) {
            document.getElementById("dateError").innerHTML = "Pick-up date cannot be in the past.";
            isValid = false;
        }
    }

    // Pick-up location: required
    var location = document.getElementById("location").value;
    if (location === "") {
        document.getElementById("locationError").innerHTML = "Please choose a pick-up location.";
        isValid = false;
    }

    // Car class: required
    var carClass = document.getElementById("carClass").value;
    if (carClass === "") {
        document.getElementById("carClassError").innerHTML = "Please choose a car class.";
        isValid = false;
    }

    // Rental days: whole number between 1 and 30
    var daysValue = document.getElementById("rentalDays").value.trim();
    var days = Number(daysValue);
    if (daysValue === "" || isNaN(days) || !Number.isInteger(days) || days < 1 || days > 30) {
        document.getElementById("daysError").innerHTML = "Rental days must be a whole number between 1 and 30.";
        isValid = false;
    }

    // Payment method: one radio button must be selected
    var paymentRadios = document.getElementsByName("paymentMethod");
    var paymentSelected = false;
    for (var i = 0; i < paymentRadios.length; i++) {
        if (paymentRadios[i].checked) {
            paymentSelected = true;
            break;
        }
    }
    if (!paymentSelected) {
        document.getElementById("paymentError").innerHTML = "Please select a payment method.";
        isValid = false;
    }

    return isValid;
}

// 3. Calculate Price and render the full breakdown
function calculatePrice() {
    var messageBox = document.getElementById("bookingMessage");
    messageBox.className = "booking-message";
    messageBox.innerHTML = "";

    if (!validateBookingForm()) {
        return null;
    }

    var carClassSelect = document.getElementById("carClass");
    var selectedOption = carClassSelect.options[carClassSelect.selectedIndex];
    var carClassName = selectedOption.getAttribute("data-name") || "";
    var dailyPrice = parseFloat(carClassSelect.value);
    var days = parseInt(document.getElementById("rentalDays").value, 10);
    var customerType = document.getElementById("customerType").value;

    // Step 1: Base price
    var basePrice = dailyPrice * days;

    // Step 2: Long-rental discount (5% if 5 days or more) using if/else
    var longRentalDiscount = 0;
    if (days >= 5) {
        longRentalDiscount = basePrice * 0.05;
    } else {
        longRentalDiscount = 0;
    }
    var baseAfterDiscount = basePrice - longRentalDiscount;

    // Step 3: Extras (sum of checked boxes)
    var extraBoxes = document.getElementsByName("extras");
    var extrasTotal = 0;
    var extraNames = [];
    for (var i = 0; i < extraBoxes.length; i++) {
        if (extraBoxes[i].checked) {
            extrasTotal += parseFloat(extraBoxes[i].value);
            extraNames.push(extraBoxes[i].getAttribute("data-label"));
        }
    }
    var extrasLabel = extraNames.length > 0 ? extraNames.join(", ") : "None";

    // Step 4: Subtotal
    var subtotal = baseAfterDiscount + extrasTotal;

    // Step 5: Customer discount on subtotal using switch
    var customerRate = 0;
    switch (customerType) {
        case "Student":
            customerRate = 0.15;
            break;
        case "CIU Staff":
            customerRate = 0.10;
            break;
        case "Loyalty Card":
            customerRate = 0.05;
            break;
        default:
            customerRate = 0;
            break;
    }
    var customerDiscount = subtotal * customerRate;

    // Step 6: Total
    var total = subtotal - customerDiscount;

    // Show breakdown inside #priceBreakdown (keeping the existing <h2> outside it)
    var breakdown = document.getElementById("priceBreakdown");
    breakdown.innerHTML =
        "<table class='breakdown-table'>" +
        "<tr><th>Step</th><th>Amount (TL)</th></tr>" +
        "<tr><td>Base price (" + carClassName + ": " + dailyPrice.toFixed(2) + " &times; " + days + " days)</td><td>" + basePrice.toFixed(2) + "</td></tr>" +
        "<tr class='discount-row'><td>Long-rental discount (5% for 5+ days)</td><td>-" + longRentalDiscount.toFixed(2) + "</td></tr>" +
        "<tr><td>Extras (" + extrasLabel + ")</td><td>" + extrasTotal.toFixed(2) + "</td></tr>" +
        "<tr><td><strong>Subtotal</strong></td><td><strong>" + subtotal.toFixed(2) + "</strong></td></tr>" +
        "<tr class='discount-row'><td>Customer discount (" + customerType + " " + (customerRate * 100) + "%)</td><td>-" + customerDiscount.toFixed(2) + "</td></tr>" +
        "<tr class='total-row'><td>Total</td><td>" + total.toFixed(2) + " TL</td></tr>" +
        "</table>";

    return total;
}

// 4. Book Now button: validate, calculate, confirm dialog, show message
function bookNow() {
    var total = calculatePrice();
    if (total === null) {
        return;
    }

    var fullName = document.getElementById("fullName").value.trim();
    var pickupDate = document.getElementById("pickupDate").value;
    var messageBox = document.getElementById("bookingMessage");

    var confirmed = confirm("Confirm your booking for " + total.toFixed(2) + " TL?");

    if (confirmed) {
        messageBox.className = "booking-message success";
        messageBox.innerHTML =
            "<strong>Thank You, " + fullName + "!</strong><br>" +
            "Your booking is confirmed.<br>" +
            "Pick-up Date: <strong>" + pickupDate + "</strong><br>" +
            "Total Price: <strong>" + total.toFixed(2) + " TL</strong>";
    } else {
        messageBox.className = "booking-message cancelled";
        messageBox.innerHTML = "<strong>Booking Cancelled.</strong> You can update your details and try again.";
    }
}

// 5. Reset button: clear form, errors, daily price, breakdown, and messages
function resetBooking() {
    document.getElementById("booking-form").reset();
    clearBookingErrors();
    document.getElementById("dailyPriceDisplay").innerHTML = "Daily Price: <strong>0.00 &#8378;</strong>";
    document.getElementById("priceBreakdown").innerHTML =
        "<p class='summary-placeholder'>Select your options and click <strong>Calculate Price</strong> to see full details</p>";
    var messageBox = document.getElementById("bookingMessage");
    messageBox.className = "booking-message";
    messageBox.innerHTML = "";
}

/*===============================
         About & FAQ page
=================================*/
function toggleFaq(question) {
    var answer = question.nextElementSibling;
    question.classList.toggle("open");
    answer.classList.toggle("show");
}

/*===============================
         Dark Mode Persistence
=================================*/
(function () {
    var toggle = document.getElementById("dark-mode-toggle");
    if (!toggle) {
        return;
    }

    // Load saved theme when the page opens
    if (localStorage.getItem("theme") === "dark") {
        toggle.checked = true;
    }

    // Save the theme whenever the checkbox is toggled
    toggle.addEventListener("change", function () {
        if (toggle.checked) {
            localStorage.setItem("theme", "dark");
        } else {
            localStorage.setItem("theme", "light");
        }
    });
})();

/*===============================
   Scroll Animations (Home & About)
=================================*/
(function () {
    var items = document.querySelectorAll(
        ".top-choices, .fleet-card, .why-us, .why-card, .team-container, .team-card, .faq-section"
    );
    if (items.length === 0) {
        return;
    }

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("show");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    items.forEach(function (item) {
        observer.observe(item);
    });
})();

