document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-rental-slideshow]").forEach((slideshow) => {
    const slides = Array.from(slideshow.querySelectorAll(".liget-rental-slide"));
    const dots = Array.from(slideshow.querySelectorAll(".liget-rental-slide-dots button"));
    const thumbnails = Array.from(slideshow.querySelectorAll(".liget-rental-thumbnails button"));
    const previousButton = slideshow.querySelector(".liget-rental-slide-prev");
    const nextButton = slideshow.querySelector(".liget-rental-slide-next");
    const pauseButton = slideshow.querySelector(".liget-rental-slide-pause");
    const openButton = slideshow.querySelector(".liget-rental-slide-open");
    const stage = slideshow.querySelector(".liget-rental-slide-stage");
    const lightbox = slideshow.querySelector(".liget-rental-lightbox");
    const lightboxImage = slideshow.querySelector(".liget-rental-lightbox-image");
    const lightboxClose = slideshow.querySelector(".liget-rental-lightbox-close");
    const lightboxPrevious = slideshow.querySelector(".liget-rental-lightbox-prev");
    const lightboxNext = slideshow.querySelector(".liget-rental-lightbox-next");
    const lightboxPause = slideshow.querySelector(".liget-rental-lightbox-pause");
    let activeIndex = 0;
    let isPaused = false;
    let intervalId = null;

    if (slides.length < 1) return;

    const showSlide = (nextIndex) => {
      slides[activeIndex]?.classList.remove("is-active");
      dots[activeIndex]?.classList.remove("is-active");
      dots[activeIndex]?.setAttribute("aria-current", "false");
      thumbnails[activeIndex]?.classList.remove("is-active");
      thumbnails[activeIndex]?.setAttribute("aria-current", "false");
      activeIndex = (nextIndex + slides.length) % slides.length;
      slides[activeIndex]?.classList.add("is-active");
      dots[activeIndex]?.classList.add("is-active");
      dots[activeIndex]?.setAttribute("aria-current", "true");
      thumbnails[activeIndex]?.classList.add("is-active");
      thumbnails[activeIndex]?.setAttribute("aria-current", "true");
      if (lightbox?.classList.contains("is-open")) {
        updateLightboxImage();
      }
    };

    const step = (direction = 1) => {
      showSlide(activeIndex + direction);
    };

    const manualStep = (direction = 1) => {
      step(direction);
      restartTimer();
    };

    const restartTimer = () => {
      if (intervalId) window.clearInterval(intervalId);
      if (slides.length < 2 || isPaused) return;
      intervalId = window.setInterval(() => step(1), 4000);
    };

    const updatePauseButtons = () => {
      [pauseButton, lightboxPause].forEach((button) => {
        if (!button) return;
        button.classList.toggle("is-paused", isPaused);
        button.setAttribute("aria-pressed", String(isPaused));
        button.setAttribute("aria-label", isPaused ? "Vetítés folytatása" : "Vetítés megállítása");
        button.textContent = isPaused ? "▶" : "Ⅱ";
      });
    };

    const togglePause = () => {
      isPaused = !isPaused;
      updatePauseButtons();
      restartTimer();
    };

    const updateLightboxImage = () => {
      if (!lightboxImage) return;
      const slide = slides[activeIndex];
      lightboxImage.src = slide?.dataset.fullImage || "";
      lightboxImage.alt = slide?.querySelector("img")?.alt || "";
    };

    const enterFullscreen = () => {
      if (!lightbox?.requestFullscreen || document.fullscreenElement) return;
      lightbox.requestFullscreen().catch(() => {});
    };

    const exitFullscreen = () => {
      if (document.fullscreenElement === lightbox && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    };

    const openLightbox = () => {
      if (!lightbox) return;
      updateLightboxImage();
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.classList.add("liget-lightbox-open");
      enterFullscreen();
    };

    const closeLightbox = () => {
      if (!lightbox) return;
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.classList.remove("liget-lightbox-open");
      exitFullscreen();
    };

    previousButton?.addEventListener("click", () => {
      manualStep(-1);
    });

    nextButton?.addEventListener("click", () => {
      manualStep(1);
    });

    dots.forEach((dot, index) => {
      dot.addEventListener("click", () => {
        showSlide(index);
        restartTimer();
      });
    });

    thumbnails.forEach((thumbnail, index) => {
      thumbnail.addEventListener("click", () => {
        showSlide(index);
        restartTimer();
      });
    });

    pauseButton?.addEventListener("click", togglePause);
    lightboxPause?.addEventListener("click", togglePause);

    openButton?.addEventListener("click", () => {
      openLightbox();
    });

    stage?.querySelectorAll("button").forEach((button) => {
      button.addEventListener("dblclick", (event) => {
        event.stopPropagation();
      });
    });

    stage?.addEventListener("dblclick", (event) => {
      if (event.target.closest("button")) return;
      openLightbox();
    });

    lightboxClose?.addEventListener("click", closeLightbox);
    lightbox?.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    lightboxPrevious?.addEventListener("click", () => manualStep(-1));
    lightboxNext?.addEventListener("click", () => manualStep(1));

    document.addEventListener("keydown", (event) => {
      if (!lightbox?.classList.contains("is-open")) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") manualStep(-1);
      if (event.key === "ArrowRight") manualStep(1);
    });

    document.addEventListener("fullscreenchange", () => {
      if (!document.fullscreenElement && lightbox?.classList.contains("is-open")) {
        closeLightbox();
      }
    });

    restartTimer();
  });
});
