// ================================
// EQUIVOCAL JAVASCRIPT
// ================================

// Identify navigation elements

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
const skipLink = document.querySelector(".skip-link");
const mainContent = document.getElementById("main-content");

// Open and close mobile navigation

function setMenuState(isOpen) {
    navLinks.classList.toggle("active", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.textContent = isOpen ? "✕" : "☰";
}

menuToggle.addEventListener("click", function () {
    setMenuState(!navLinks.classList.contains("active"));
});

document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape" ||
        !navLinks.classList.contains("active")) {
        return;
    }

    setMenuState(false);
    menuToggle.focus();
});

// Close menu after selecting a link

navLinks.querySelectorAll("a").forEach(function (link) {

    link.addEventListener("click", function () {

        setMenuState(false);

    });

});

skipLink.addEventListener("click", function (event) {
    event.preventDefault();
    mainContent.focus();
    mainContent.scrollIntoView();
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

const testingTurnstileSiteKey =
    "1x00000000000000000000AA";
const productionTurnstileSiteKey =
    "0x4AAAAAAHIyo3YGMdHgRfc-";
const localTurnstileHostnames =
    ["localhost", "127.0.0.1", "[::1]"];
const turnstileSiteKey =
    localTurnstileHostnames.includes(window.location.hostname)
        ? testingTurnstileSiteKey
        : productionTurnstileSiteKey;
const turnstileContainer =
    document.getElementById("turnstile-widget");
let turnstileWidgetId;
let turnstileRenderStarted = false;

function renderTurnstile() {
    if (turnstileRenderStarted ||
        typeof window.turnstile === "undefined") {
        return;
    }

    turnstileRenderStarted = true;
    turnstileWidgetId = window.turnstile.render(
        turnstileContainer,
        {
            sitekey: turnstileSiteKey,
            theme: "dark"
        }
    );
}

const turnstileApiScript =
    document.getElementById("turnstile-api");

if (typeof window.turnstile !== "undefined") {
    renderTurnstile();
} else {
    turnstileApiScript.addEventListener("load", renderTurnstile);
}

const enquiryForm = document.getElementById("enquiry-form");

const formMessage = document.getElementById("form-message");

const enquiryFields = {
    name: document.getElementById("name"),
    company: document.getElementById("company"),
    phone: document.getElementById("phone"),
    email: document.getElementById("email"),
    industry: document.getElementById("industry"),
    message: document.getElementById("message")
};

function setFieldError(fieldName, message) {
    const field = enquiryFields[fieldName];
    const error = document.getElementById(fieldName + "-error");

    field.setAttribute("aria-invalid", "true");
    error.textContent = message;
    error.hidden = false;
}

function clearFieldError(fieldName) {
    const field = enquiryFields[fieldName];
    const error = document.getElementById(fieldName + "-error");

    field.removeAttribute("aria-invalid");
    error.textContent = "";
    error.hidden = true;
}

function getFieldError(fieldName) {
    const field = enquiryFields[fieldName];
    const value = field.value.trim();

    if (!value) {
        return "This field is required.";
    }

    if (fieldName === "email" && !field.validity.valid) {
        return "Please enter a valid email address.";
    }

    if (fieldName === "phone") {
        const cleanPhone = value.replace(/[\s-]/g, "");
        const phonePattern = /^(?:\+?60|0)1\d{8,9}$/;

        if (!phonePattern.test(cleanPhone)) {
            return "Please enter a valid Malaysian mobile number.";
        }
    }

    if (fieldName === "message" && value.length < 10) {
        return "Please provide more details about your requirements.";
    }

    return "";
}

Object.keys(enquiryFields).forEach(function (fieldName) {
    const field = enquiryFields[fieldName];
    const eventName = field.tagName === "SELECT" ? "change" : "input";

    field.addEventListener(eventName, function () {
        if (!getFieldError(fieldName)) {
            clearFieldError(fieldName);
        }
    });
});

enquiryForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();

    const company = document.getElementById("company").value.trim();

    const phone = document.getElementById("phone").value.trim();

    const email = document.getElementById("email").value.trim();

    const industry = document.getElementById("industry").value;

    const message = document.getElementById("message").value.trim();
    const fieldNames = ["name", "company", "phone", "email",
        "industry", "message"];
    const invalidFields = [];

    fieldNames.forEach(clearFieldError);

    // Check empty fields

    if (!name || !company || !phone ||
        !email || !industry || !message) {

        fieldNames.forEach(function (fieldName) {
            const fieldError = getFieldError(fieldName);

            if (fieldError) {
                setFieldError(fieldName, fieldError);
                invalidFields.push(fieldName);
            }
        });

        formMessage.textContent =
            "Please complete all required fields.";

        formMessage.className = "error";

        enquiryFields[invalidFields[0]].focus();
        return;
    }

    // Check email format

    if (!document.getElementById("email").validity.valid) {

        setFieldError("email",
            "Please enter a valid email address.");

        formMessage.textContent =
            "Please enter a valid email address.";

        formMessage.className = "error";

        enquiryFields.email.focus();
        return;
    }

    // Check Malaysian mobile number format

    const cleanPhone = phone.replace(/[\s-]/g, "");

    const phonePattern = /^(?:\+?60|0)1\d{8,9}$/;

    if (!phonePattern.test(cleanPhone)) {

        setFieldError("phone",
            "Please enter a valid Malaysian mobile number.");

        formMessage.textContent =
            "Please enter a valid Malaysian mobile number.";

        formMessage.className = "error";

        enquiryFields.phone.focus();
        return;
    }

    // Check business requirements

    if (message.length < 10) {

        setFieldError("message",
            "Please provide more details about your requirements.");

        formMessage.textContent =
            "Please provide more details about your requirements.";

        formMessage.className = "error";

        enquiryFields.message.focus();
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
        window.turnstile.reset(turnstileWidgetId);
    }

}
});