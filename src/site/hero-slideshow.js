(() => {
  const slideshow = document.querySelector("[data-hero-slideshow]");
  if (!slideshow) return;

  const slides = [...slideshow.querySelectorAll(".heroSlide")];
  if (slides.length < 2) return;

  let activeIndex = 0;

  window.setInterval(() => {
    const previousSlide = slides[activeIndex];
    activeIndex = (activeIndex + 1) % slides.length;
    const nextSlide = slides[activeIndex];

    previousSlide.classList.remove("is-active");
    previousSlide.setAttribute("aria-hidden", "true");
    previousSlide.setAttribute("tabindex", "-1");

    nextSlide.classList.add("is-active");
    nextSlide.setAttribute("aria-hidden", "false");
    nextSlide.removeAttribute("tabindex");
  }, 3000);
})();
