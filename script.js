// EQUIVOCAL MALAYSIA

// Run when the webpage finishes loading
document.addEventListener("DOMContentLoaded", function () {
    console.log("EQUIVOCAL website loaded successfully.");

    // Update homepage description
    const description = document.querySelector("p");

    if (description) {
        description.textContent = "Website Development & AI Workforce";
    }
});

// Button functionality
function sayHello() {
    alert("Welcome to EQUIVOCAL MALAYSIA!");
}