document.addEventListener("DOMContentLoaded", function () {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");

  /* =========================
     MENU MOBILE
  ========================= */
  if (toggle && nav) {
    toggle.closest(".header-wrap").classList.add("menu-ready");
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

  const map = document.querySelector(".map-disclosure");
  if (map) {
    const frame = map.querySelector("iframe[data-src]");
    map.addEventListener("toggle", () => {
      if (map.open && !frame.hasAttribute("src")) {
        frame.src = frame.dataset.src;
      }
    });
  }
});
