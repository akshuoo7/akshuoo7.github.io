async function loadComponent(placeholder) {
    const componentPath = placeholder.dataset.include;
    if (!componentPath) {
        throw new Error("Missing data-include path on component placeholder.");
    }

    const response = await fetch(new URL(componentPath, document.baseURI));
    if (!response.ok) {
        throw new Error(`Could not load ${componentPath}: ${response.status} ${response.statusText}`);
    }

    placeholder.innerHTML = await response.text();
}

const placeholders = [...document.querySelectorAll("[data-include]")];
if (!placeholders.length) {
    throw new Error("No data-include component placeholders found.");
}

Promise.all(placeholders.map(loadComponent)).catch((error) => {
    console.error("Unable to load the shared page components.", error);
});