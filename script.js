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
    if (email === "" || !email.includes("@") || !email.includes(".")) {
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
