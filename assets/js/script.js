document.addEventListener("DOMContentLoaded", function () {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");

  /* =========================
     MENU MOBILE
  ========================= */
  if (toggle && nav) {
    const closeMenu = () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menu");
    };

    const openMenu = () => {
      nav.classList.add("open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Fechar menu");
    };

    toggle.addEventListener("click", function () {
      const isOpen = nav.classList.contains("open");
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", function () {
        closeMenu();
      });
    });

    document.addEventListener("click", function (event) {
      const clickedInsideMenu = nav.contains(event.target);
      const clickedToggle = toggle.contains(event.target);

      if (!clickedInsideMenu && !clickedToggle && nav.classList.contains("open")) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        closeMenu();
        toggle.focus();
      }
    });
  }

  /* =========================
     ANIMAÇÃO FADE-UP
  ========================= */
  const animatedElements = document.querySelectorAll(".fade-up");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (animatedElements.length) {
    if (prefersReducedMotion) {
      animatedElements.forEach((element) => {
        element.classList.add("visible");
      });
    } else if ("IntersectionObserver" in window) {
      document.documentElement.classList.add("motion-ready");
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              observer.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.15
        }
      );

      animatedElements.forEach((element) => {
        observer.observe(element);
      });
    } else {
      animatedElements.forEach((element) => {
        element.classList.add("visible");
      });
    }
  }
});
