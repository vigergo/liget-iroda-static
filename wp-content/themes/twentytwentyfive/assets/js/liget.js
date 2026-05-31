document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".liget-menu-toggle");
  const nav = document.querySelector(".liget-nav");
  const header = document.querySelector(".liget-header");
  let lastScrollY = window.scrollY;

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
      header?.classList.toggle("is-menu-open", isOpen);
    });
  }

  document.querySelectorAll("[data-liget-popup]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();

      const width = Math.min(980, Math.max(720, Math.floor(window.screen.width * 0.62)));
      const height = Math.min(720, Math.max(560, Math.floor(window.screen.height * 0.68)));
      const left = Math.max(0, Math.floor((window.screen.width - width) / 2));
      const top = Math.max(0, Math.floor((window.screen.height - height) / 2));
      const popup = window.open(
        link.href,
        "ligetLocation",
        `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`
      );

      if (popup) {
        popup.focus();
      } else {
        window.open(link.href, "_blank", "noopener,noreferrer");
      }
    });
  });

  if (!header) return;

  const updateHeader = () => {
    const currentScrollY = window.scrollY;
    const isScrolled = currentScrollY > 16;
    const isScrollingDown = currentScrollY > lastScrollY;
    const canHide = currentScrollY > 120 && !header.classList.contains("is-menu-open");

    header.classList.toggle("is-scrolled", isScrolled);

    if (header.dataset.headerBehavior === "reveal") {
      header.classList.toggle("is-hidden", isScrollingDown && canHide);
    } else {
      header.classList.remove("is-hidden");
    }

    lastScrollY = currentScrollY;
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
});
