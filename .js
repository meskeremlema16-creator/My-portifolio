// Typing effect in the home section
const typingText = document.getElementById("typing-text");
const roles = [
    "Information Systems Student",
    "Aspiring Web Developer",
    "Creative Learner"
];

let roleIndex = 0;
let characterIndex = 0;
let deleting = false;

function runTypingEffect() {
    const currentRole = roles[roleIndex];

    if (!deleting) {
        characterIndex++;
        typingText.textContent = currentRole.substring(0, characterIndex);

        if (characterIndex === currentRole.length) {
            deleting = true;
            setTimeout(runTypingEffect, 1300);
            return;
        }
    } else {
        characterIndex--;
        typingText.textContent = currentRole.substring(0, characterIndex);

        if (characterIndex === 0) {
            deleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
        }
    }

    setTimeout(runTypingEffect, deleting ? 45 : 85);
}

if (typingText) {
    runTypingEffect();
}

// Mobile navigation menu
const menuToggle = document.getElementById("menu-toggle");
const navigation = document.getElementById("navigation");

menuToggle.addEventListener("click", function () {
    const isOpen = navigation.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", isOpen);
});

document.querySelectorAll(".nav-link").forEach(function (link) {
    link.addEventListener("click", function () {
        navigation.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
    });
});

// Dark and light theme toggle
const themeToggle = document.getElementById("theme-toggle");
const themeIcon = themeToggle.querySelector(".theme-icon");
const savedTheme = localStorage.getItem("portfolio-theme");

function applyTheme(theme) {
    const isLight = theme === "light";
    document.body.classList.toggle("light-theme", isLight);
    themeIcon.textContent = isLight ? "☀️" : "🌙";
    themeToggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
    themeToggle.setAttribute("title", isLight ? "Switch to dark mode" : "Switch to light mode");
}

applyTheme(savedTheme || "dark");

themeToggle.addEventListener("click", function () {
    const nextTheme = document.body.classList.contains("light-theme") ? "dark" : "light";
    applyTheme(nextTheme);
    localStorage.setItem("portfolio-theme", nextTheme);
});

// Highlight the current navigation link while scrolling
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav-link");

window.addEventListener("scroll", function () {
    let currentSection = "home";

    sections.forEach(function (section) {
        if (window.scrollY >= section.offsetTop - 130) {
            currentSection = section.id;
        }
    });

    navLinks.forEach(function (link) {
        link.classList.toggle(
            "active",
            link.getAttribute("href") === "#" + currentSection
        );
    });
});

// Contact form: front-end demo only (does not send an email)
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

contactForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const visitorName = document.getElementById("name").value.trim();
    formStatus.textContent = "Thank you, " + visitorName + "! Your message is ready. This demo form does not send email yet.";
    contactForm.reset();
});

// Current year in footer
document.getElementById("year").textContent = new Date().getFullYear();