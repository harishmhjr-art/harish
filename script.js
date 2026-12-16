/* ==========================================================
   M. Harish Jeyaraj – portfolio interactions (vanilla ES6+)
   ========================================================== */

// CONFIGURATION: paste a form endpoint here (e.g. a Formspree URL
// like "https://formspree.io/f/xxxxxx"). Leave empty to show setup notice.
const FORM_ENDPOINT = "";

document.addEventListener("DOMContentLoaded", () => {
  document.body.classList.add("loaded");
  document.getElementById("year").textContent = new Date().getFullYear();

  initMobileNav();
  initTyping();
  initReveal();
  initFilter("[data-filter]", "[data-cat]", "data-filter", "data-cat");
  initFilter("[data-gfilter]", "[data-gcat]", "data-gfilter", "data-gcat");
  initContactForm();
});

/* Mobile navigation */
function initMobileNav() {
  const toggle = document.querySelector(".menu-toggle");
  const links = document.getElementById("nav-links");

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    links.classList.toggle("open", !open);
  });

  // Close the menu after choosing a link
  links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      toggle.setAttribute("aria-expanded", "false");
      links.classList.remove("open");
    })
  );
}

/* Typing animation for hero titles */
function initTyping() {
  const el = document.querySelector(".typed");
  if (!el) return;
  const words = el.dataset.words.split(",");
  let wordIndex = 0, charIndex = 0, deleting = false;

  const tick = () => {
    const word = words[wordIndex];
    el.textContent = word.slice(0, charIndex);

    let delay = deleting ? 45 : 90;
    if (!deleting && charIndex === word.length) {
      delay = 1600;
      deleting = true;
    } else if (deleting && charIndex === 0) {
      deleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      delay = 300;
    } else {
      charIndex += deleting ? -1 : 1;
    }
    setTimeout(tick, delay);
  };

  // Respect reduced motion: show the first title statically
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    el.textContent = words[0];
    return;
  }
  tick();
}

/* Scroll reveal */
function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((i) => i.classList.add("visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  items.forEach((i) => observer.observe(i));
}

/* Category filters (projects and creative works) */
function initFilter(buttonSelector, itemSelector, btnAttr, itemAttr) {
  const buttons = document.querySelectorAll(buttonSelector);
  if (!buttons.length) return;

  buttons.forEach((btn) =>
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute(btnAttr);
      buttons.forEach((b) => b.classList.toggle("active", b === btn));

      document.querySelectorAll(itemSelector).forEach((item) => {
        const match = filter === "all" || item.getAttribute(itemAttr) === filter;
        item.classList.toggle("hide", !match);
        item.style.display = match ? "" : "none";
      });
    })
  );
}

/* Contact form: sends only when an endpoint is configured */
function initContactForm() {
  const form = document.getElementById("contact-form");
  const status = form.querySelector(".form-status");
  const submit = form.querySelector("button[type='submit']");

  const setStatus = (msg, type = "") => {
    status.textContent = msg;
    status.className = `form-status ${type}`;
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      setStatus("Please fill in all fields with a valid email.", "err");
      return;
    }

    if (!FORM_ENDPOINT) {
      setStatus(
        "Form setup needed: add an endpoint in js/script.js (FORM_ENDPOINT). Until then, email harishmhjr@gmail.com directly. Your message was NOT sent.",
        "err"
      );
      return;
    }

    const data = Object.fromEntries(new FormData(form).entries());
    submit.disabled = true;
    setStatus("Sending...");

    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      form.reset();
      setStatus("Thanks! Your message has been sent.", "ok");
    } catch (err) {
      setStatus("Sorry, the message could not be sent. Please email harishmhjr@gmail.com.", "err");
    } finally {
      submit.disabled = false;
    }
  });
}
