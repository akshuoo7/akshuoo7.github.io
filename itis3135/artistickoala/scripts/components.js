// Load the shared header and footer so every page has consistent navigation and branding.
async function loadComponent(targetId, fileName) {
    const target = document.getElementById(targetId);
    if (!target) return;

    try {
        const response = await fetch(fileName);
        if (!response.ok) throw new Error(`Could not load ${fileName}`);
        target.innerHTML = await response.text();

        if (targetId === "header") {
            const currentPage = window.location.pathname.split("/").pop() || "index.html";
            const currentLink = target.querySelector(`a[href="${currentPage}"]`);
            if (currentLink) currentLink.setAttribute("aria-current", "page");

            const menuButton = target.querySelector(".menu-toggle");
            const navigation = target.querySelector(".main-navigation");
            if (menuButton && navigation) {
                menuButton.addEventListener("click", () => {
                    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
                    menuButton.setAttribute("aria-expanded", String(!isOpen));
                    navigation.classList.toggle("main-navigation-open");
                });
            }
        }
    } catch (error) {
        console.error(error);
        target.textContent = "The page navigation could not be loaded.";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const header = document.getElementById("header");
    const footer = document.getElementById("footer");
    if (header) loadComponent("header", header.dataset.component);
    if (footer) loadComponent("footer", footer.dataset.component);
});
