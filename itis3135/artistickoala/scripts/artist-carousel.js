document.addEventListener("DOMContentLoaded", () => {
    const carousel = document.querySelector("[data-artist-carousel]");
    if (!carousel) throw new Error("Artist carousel is missing.");

    const track = carousel.querySelector(".artist-track");
    const slides = Array.from(carousel.querySelectorAll(".artist-slide"));
    const previousButton = carousel.querySelector("[data-artist-previous]");
    const nextButton = carousel.querySelector("[data-artist-next]");
    const status = carousel.querySelector("[data-artist-status]");

    if (!track || slides.length !== 6 || !previousButton || !nextButton || !status) {
        throw new Error("Artist carousel markup must include six slides and both controls.");
    }

    const requestedId = window.location.hash.slice(1);
    const requestedIndex = slides.findIndex((slide) => slide.id === requestedId);
    let activeIndex = requestedIndex >= 0 ? requestedIndex : 0;
    carousel.classList.add("artist-carousel-ready");

    function showSlide(index) {
        activeIndex = (index + slides.length) % slides.length;
        track.style.transform = `translateX(-${activeIndex * (100 / slides.length)}%)`;
        slides.forEach((slide, slideIndex) => {
            slide.setAttribute("aria-hidden", String(slideIndex !== activeIndex));
            slide.setAttribute("aria-label", `${slideIndex + 1} of ${slides.length}`);
        });
        status.textContent = `${activeIndex + 1} of ${slides.length}`;
    }

    previousButton.addEventListener("click", () => showSlide(activeIndex - 1));
    nextButton.addEventListener("click", () => showSlide(activeIndex + 1));
    showSlide(activeIndex);
    if (requestedIndex >= 0) carousel.scrollIntoView({ block: "start" });
});
