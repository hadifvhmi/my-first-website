// ================================
// EQUIVOCAL JAVASCRIPT
// ================================

// Identify navigation elements

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

// Open and close mobile navigation

menuToggle.addEventListener("click", function () {

    const isOpen = navLinks.classList.toggle("active");

    menuToggle.setAttribute("aria-expanded", String(isOpen));

    menuToggle.textContent = isOpen ? "✕" : "☰";

});

// Close menu after selecting a link

navLinks.querySelectorAll("a").forEach(function (link) {

    link.addEventListener("click", function () {

        navLinks.classList.remove("active");

        menuToggle.setAttribute("aria-expanded", "false");

        menuToggle.textContent = "☰";

    });

});

// Load animated service graphics when their cards enter the viewport

const serviceCards = document.querySelectorAll(".service-card[data-graphic]");

function loadServiceGraphic(card) {

    const graphic = card.querySelector(".service-graphic");

    if (!graphic || !graphic.dataset.src) {
        return;
    }

    graphic.src = graphic.dataset.src;
    delete graphic.dataset.src;

}

if (typeof window.IntersectionObserver === "function") {

    const serviceGraphicObserver = new IntersectionObserver(
        function (entries, observer) {

            entries.forEach(function (entry) {

                if (!entry.isIntersecting) {
                    return;
                }

                loadServiceGraphic(entry.target);
                observer.unobserve(entry.target);

            });

        },
        {
            threshold: 0.01
        }
    );

    serviceCards.forEach(function (card) {
        serviceGraphicObserver.observe(card);
    });

} else {

    serviceCards.forEach(loadServiceGraphic);

}
// ================================
// FORM VALIDATION
// ================================

const enquiryForm = document.getElementById("enquiry-form");

const formMessage = document.getElementById("form-message");

enquiryForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();

    const company = document.getElementById("company").value.trim();

    const phone = document.getElementById("phone").value.trim();

    const email = document.getElementById("email").value.trim();

    const industry = document.getElementById("industry").value;

    const message = document.getElementById("message").value.trim();

    // Check empty fields

    if (!name || !company || !phone ||
        !email || !industry || !message) {

        formMessage.textContent =
            "Please complete all required fields.";

        formMessage.className = "error";

        return;
    }

    // Check email format

    if (!document.getElementById("email").validity.valid) {

        formMessage.textContent =
            "Please enter a valid email address.";

        formMessage.className = "error";

        return;
    }

    // Check Malaysian mobile number format

    const cleanPhone = phone.replace(/[\s-]/g, "");

    const phonePattern = /^(?:\+?60|0)1\d{8,9}$/;

    if (!phonePattern.test(cleanPhone)) {

        formMessage.textContent =
            "Please enter a valid Malaysian mobile number.";

        formMessage.className = "error";

        return;
    }

    // Check business requirements

    if (message.length < 10) {

        formMessage.textContent =
            "Please provide more details about your requirements.";

        formMessage.className = "error";

        return;
    }

    

   // Prepare enquiry data

 // Get Cloudflare Turnstile verification token
const turnstileToken = new FormData(enquiryForm)
    .get("cf-turnstile-response");

// Prevent submission without verification
if (!turnstileToken) {
    formMessage.textContent =
        "Please complete the human verification.";
    formMessage.className = "error";
    return;
}

// Prepare enquiry data
const enquiryData = {
    name,
    company,
    phone,
    email,
    industry,
    message,
    turnstileToken
};
// Send enquiry to backend

try {

    formMessage.textContent = "Sending enquiry...";
    formMessage.className = "";

const response = await fetch(
    "/api/enquiry",
    {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(enquiryData)
    }
);

// Handle rate limiting
if (response.status === 429) {
    throw new Error(
        "Too many submissions. Please wait one minute before trying again."
    );
}

const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(result.message || "Submission failed.");
    }

    formMessage.textContent = result.message;
    formMessage.className = "success";

} catch (error) {

    formMessage.textContent = error.message ||
        "Unable to submit enquiry. Please try again.";

    formMessage.className = "error";

} finally {

    // Reset Cloudflare Turnstile after submission
    if (typeof window.turnstile !== "undefined") {
        window.turnstile.reset();
    }

}
});