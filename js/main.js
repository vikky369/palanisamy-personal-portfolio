const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const navLinks = document.querySelectorAll(".site-nav a");

function scrollToHash(hash, behavior = reducedMotion ? "auto" : "smooth") {
  const target = document.getElementById(decodeURIComponent(hash.slice(1)));
  if (!target) return;

  const reveal = target.closest(".reveal");
  let revealOffset = 0;
  if (reveal) {
    reveal.classList.add("is-visible");
    const transform = window.getComputedStyle(reveal).transform;
    if (transform !== "none") revealOffset = new DOMMatrixReadOnly(transform).m42;
  }
  const top = target.getBoundingClientRect().top + window.scrollY - revealOffset - header.offsetHeight - 18;
  window.scrollTo({ top, behavior });
}

function navigateToHash(hash) {
  if (!document.getElementById(decodeURIComponent(hash.slice(1)))) return;
  window.history.pushState(null, "", hash);
  scrollToHash(hash);
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  siteNav.classList.toggle("is-open", isOpen);
});

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    navigateToHash(link.hash);
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    siteNav.classList.remove("is-open");
  });
});

const revealItems = document.querySelectorAll(".reveal");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const roleRotator = document.querySelector(".role-rotator");
const roleArticle = document.querySelector(".role-article");
const roles = ["Mechanical Engineer", "Robotics Developer", "Aspiring Entrepreneur"];

if (!reducedMotion && roleRotator) {
  let roleIndex = 0;
  let characterIndex = roles[roleIndex].length;
  let deleting = true;

  function animateRole() {
    const role = roles[roleIndex];
    roleRotator.textContent = role.slice(0, characterIndex);

    if (deleting) {
      characterIndex -= 1;
      if (characterIndex < 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        roleArticle.textContent = /^[aeiou]/i.test(roles[roleIndex]) ? "an" : "a";
        characterIndex = 0;
        window.setTimeout(animateRole, 300);
        return;
      }
      window.setTimeout(animateRole, 38);
      return;
    }

    characterIndex += 1;
    if (characterIndex > roles[roleIndex].length) {
      deleting = true;
      window.setTimeout(animateRole, 1500);
      return;
    }
    window.setTimeout(animateRole, 75);
  }

  window.setTimeout(animateRole, 1800);
}

if (reducedMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => revealObserver.observe(item));
}

window.addEventListener("popstate", () => {
  if (window.location.hash) scrollToHash(window.location.hash);
});
window.addEventListener("load", () => {
  if (window.location.hash) {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => scrollToHash(window.location.hash, "auto"));
    });
  }
}, { once: true });

const lightbox = document.querySelector(".lightbox");
const lightboxImage = document.querySelector(".lightbox-image");
const lightboxPdf = document.querySelector(".lightbox-pdf");
const lightboxFigure = document.querySelector(".lightbox-figure");
const lightboxCaption = document.querySelector(".lightbox-caption");
const closeButton = document.querySelector(".lightbox-close");
const previousButton = document.querySelector(".lightbox-prev");
const nextButton = document.querySelector(".lightbox-next");
let activeLightboxTriggers = [];
let activeImageIndex = 0;
let previouslyFocusedElement = null;

function showLightboxImage(index) {
  if (index < 0 || index >= activeLightboxTriggers.length) return;
  activeImageIndex = index;
  const trigger = activeLightboxTriggers[activeImageIndex];
  const pdfUrl = trigger.dataset.pdf;
  if (pdfUrl) {
    lightboxImage.hidden = true;
    lightboxPdf.hidden = false;
    lightboxFigure.classList.add("has-pdf");
    lightboxPdf.src = pdfUrl;
  } else {
    const image = trigger.querySelector("img");
    lightboxPdf.hidden = true;
    lightboxPdf.src = "about:blank";
    lightboxFigure.classList.remove("has-pdf");
    lightboxImage.hidden = false;
    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt;
  }
  lightboxCaption.textContent = trigger.getAttribute("aria-label")
    .replace(/^Open patent document:\s*/i, "")
    .replace(/^Open project image:\s*/i, "")
    .replace(/^Open (publication|certificate|honours and awards) (?:image|document):?\s*/i, "$1: ");
  previousButton.disabled = activeImageIndex === 0;
  nextButton.disabled = activeImageIndex === activeLightboxTriggers.length - 1;
}

function openLightbox(trigger) {
  previouslyFocusedElement = document.activeElement;
  const gallery = trigger.closest(".patent-grid, .publication-grid, .certificate-grid, .award-gallery");
  activeLightboxTriggers = gallery ? [...gallery.querySelectorAll(".lightbox-trigger")] : [trigger];
  showLightboxImage(activeLightboxTriggers.indexOf(trigger));
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("lightbox-open");
  closeButton.focus();
}

function closeLightbox() {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("lightbox-open");
  lightboxPdf.src = "about:blank";
  lightboxPdf.hidden = true;
  lightboxFigure.classList.remove("has-pdf");
  lightboxImage.hidden = false;
  if (previouslyFocusedElement) previouslyFocusedElement.focus();
}

document.querySelectorAll(".lightbox-trigger").forEach((trigger) => {
  trigger.addEventListener("click", () => openLightbox(trigger));
});

closeButton.addEventListener("click", closeLightbox);
previousButton.addEventListener("click", () => {
  showLightboxImage(activeImageIndex - 1);
});
nextButton.addEventListener("click", () => {
  showLightboxImage(activeImageIndex + 1);
});

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (!lightbox.classList.contains("is-open")) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") showLightboxImage(activeImageIndex - 1);
  if (event.key === "ArrowRight") showLightboxImage(activeImageIndex + 1);
});

header.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
    siteNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    menuToggle.focus();
  }
});
