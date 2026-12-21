const carousel = document.querySelector(".home-carousel");
const slides = Array.from(carousel.querySelectorAll("figure"));
const photos = carousel.querySelector(".carousel-slides");
const controls = carousel.querySelector(".carousel-actions");
const toggle = carousel.querySelector("[data-carousel-toggle]");
let current = 0;
let timer;

function showPhoto(step) {
  slides[current].hidden = true;
  current = (current + step + slides.length) % slides.length;
  slides[current].hidden = false;
}

function pause() {
  window.clearInterval(timer);
  timer = undefined;
  toggle.textContent = "Reproduzir";
  photos.setAttribute("aria-live", "polite");
}

function play() {
  photos.setAttribute("aria-live", "off");
  toggle.textContent = "Pausar";
  timer = window.setInterval(() => {
    if (!document.hidden && !carousel.matches(":hover, :focus-within")) {
      showPhoto(1);
    }
  }, 4000);
}

toggle.addEventListener("click", () => {
  if (timer === undefined) {
    play();
  } else {
    pause();
  }
});
controls.querySelectorAll("[data-carousel-step]").forEach((button) => {
  button.addEventListener("click", () => {
    pause();
    showPhoto(Number(button.dataset.carouselStep));
  });
});

controls.hidden = false;
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  pause();
} else {
  play();
}
