const languageButton = document.querySelector(".language-switch");
const translatableElements = document.querySelectorAll("[data-ru][data-en]");
const revealElements = document.querySelectorAll(
  ".hero-copy, .hero-visual, .section-heading, .about-lead, .about-details, .stack-intro, .stack-card, .stack-note, .work-intro, .project-placeholder, .contact-terminal, .site-footer"
);
const interactiveCards = document.querySelectorAll(".stack-card, .project-placeholder");
const detailDialog = document.querySelector(".detail-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogDescription = document.querySelector(".dialog-description");
const closeDialogButton = document.querySelector(".dialog-close");
const scrollProgress = document.querySelector(".scroll-progress span");

let currentLanguage = "ru";
let scrollUpdateScheduled = false;

revealElements.forEach((element, index) => {
  element.classList.add("reveal");
  if (element.matches(".stack-card, .project-placeholder")) {
    element.style.setProperty("--reveal-delay", `${(index % 4) * 90}ms`);
  }
});

document.documentElement.classList.add("motion-ready");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12 });

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

function updateScrollProgress() {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
  scrollProgress.style.transform = `scaleX(${progress})`;
  scrollUpdateScheduled = false;
}

window.addEventListener("scroll", () => {
  if (!scrollUpdateScheduled) {
    window.requestAnimationFrame(updateScrollProgress);
    scrollUpdateScheduled = true;
  }
}, { passive: true });

updateScrollProgress();

function showCardDetails(card) {
  dialogTitle.textContent = card.dataset.modalTitle;
  dialogDescription.textContent = card.dataset[currentLanguage === "ru" ? "modalRu" : "modalEn"];
  detailDialog.showModal();
}

function addClickRipple(element, event) {
  const bounds = element.getBoundingClientRect();
  const ripple = document.createElement("span");
  ripple.className = "ripple";
  ripple.setAttribute("aria-hidden", "true");
  ripple.style.left = `${event.clientX ? event.clientX - bounds.left : bounds.width / 2}px`;
  ripple.style.top = `${event.clientY ? event.clientY - bounds.top : bounds.height / 2}px`;
  element.append(ripple);
  ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
}

interactiveCards.forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const bounds = card.getBoundingClientRect();
    card.style.setProperty("--pointer-x", `${event.clientX - bounds.left}px`);
    card.style.setProperty("--pointer-y", `${event.clientY - bounds.top}px`);
  });

  card.addEventListener("click", (event) => {
    addClickRipple(card, event);
    showCardDetails(card);
  });

  if (card.matches(".project-placeholder")) {
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        showCardDetails(card);
      }
    });
  }
});

document.querySelectorAll(".button").forEach((button) => {
  button.addEventListener("click", (event) => addClickRipple(button, event));
});

closeDialogButton.addEventListener("click", () => detailDialog.close());
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && detailDialog.open) {
    event.preventDefault();
    detailDialog.close();
  }
});
detailDialog.addEventListener("click", (event) => {
  if (event.target === detailDialog) {
    detailDialog.close();
  }
});

languageButton.addEventListener("click", () => {
  currentLanguage = currentLanguage === "ru" ? "en" : "ru";
  document.documentElement.lang = currentLanguage;

  for (const element of translatableElements) {
    element.innerHTML = element.dataset[currentLanguage];
  }

  languageButton.innerHTML = currentLanguage === "ru" ? "EN <span>↗</span>" : "RU <span>↗</span>";
  languageButton.setAttribute(
    "aria-label",
    currentLanguage === "ru" ? "Switch language to English" : "Переключить язык на русский"
  );
});
