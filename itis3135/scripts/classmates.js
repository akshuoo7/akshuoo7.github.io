const apiUrl = "https://intro-form.tommyhost.ing/";
const yearbookGrid = document.getElementById("yearbook-cards");
const yearbookStatus = document.getElementById("yearbook-status");
const spotlightHeading = document.getElementById("spotlight-heading");
const spotlightCard = document.getElementById("spotlight-card");
const randomButton = document.getElementById("random-button");
const searchInput = document.getElementById("yearbook-search");
const sortSelect = document.getElementById("yearbook-sort");

const text = (value) => typeof value === "string" ? value.trim() : "";
let classmates = [];
let visibleClassmates = [];
let spotlightClassmate;

function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
}

function getImageUrl(value, record) {
    const source = text(value);
    if (!source) return "";
    if (/^data:image\/(?:jpeg|png|gif|webp|avif);base64,/i.test(source)) return source;

    try {
        const baseUrl = text(record.jsonUrl) || text(record.baseSiteUrl) || location.href;
        const url = new URL(source, baseUrl);
        return ["https:", "http:"].includes(url.protocol) ? url.href : "";
    } catch (error) {
        return "";
    }
}

function makeClassmate(username, record) {
    const data = record.introductionData;
    const firstName = text(data.firstName);
    const lastName = text(data.lastName);
    const name = [firstName, data.middleName, data.nickname, lastName]
        .map(text).filter(Boolean).join(" ") || username;
    const mascot = [text(data.adjectives), text(data.animal)].filter(Boolean).join(" ");

    return {
        username: username,
        record: record,
        data: data,
        name: name,
        firstName: firstName,
        lastName: lastName,
        mascot: mascot,
        animal: text(data.animal),
        quote: text(data.quote),
        searchText: `${username} ${name} ${mascot} ${text(data.quote)} ${text(data.quoteAuthor)}`.toLowerCase()
    };
}

function createCard(classmate, spotlight = false) {
    const { data, name, mascot, quote, record } = classmate;
    const card = element("article", spotlight ? "classmate-card spotlight-card" : "classmate-card");
    const imageUrl = getImageUrl(data.img, record);

    if (imageUrl) {
        const image = element("img", "classmate-picture");
        image.src = imageUrl;
        image.alt = `${name}'s profile picture`;
        image.loading = "lazy";
        image.referrerPolicy = "no-referrer";
        card.appendChild(image);
    } else {
        const initials = name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
        card.appendChild(element("div", "initials", initials || "?"));
    }

    const details = element("div", "classmate-details");
    details.appendChild(element("h3", "classmate-name", name));
    if (mascot) details.appendChild(element("p", "classmate-mascot", `Mascot: ${mascot}`));

    if (quote) {
        const blockquote = element("blockquote", "", quote);
        const author = text(data.quoteAuthor);
        if (author) blockquote.appendChild(element("cite", "", author));
        details.appendChild(blockquote);
    }

    const date = new Date(record.lastUpdated);
    if (!Number.isNaN(date.getTime())) {
        const time = element("time", "", `Added ${date.toLocaleDateString()}`);
        time.dateTime = date.toISOString();
        const dateLine = element("p", "classmate-date");
        dateLine.appendChild(time);
        details.appendChild(dateLine);
    }

    card.appendChild(details);
    return card;
}

function showSpotlight(classmate, heading) {
    spotlightClassmate = classmate;
    spotlightHeading.textContent = heading;
    spotlightCard.replaceChildren(createCard(classmate, true));
}

function compareClassmates(first, second, sortBy) {
    if (sortBy === "newest") {
        return text(second.record.lastUpdated).localeCompare(text(first.record.lastUpdated));
    }
    if (sortBy === "first") {
        return first.firstName.localeCompare(second.firstName);
    }
    if (sortBy === "mascot") {
        return first.animal.localeCompare(second.animal) || first.name.localeCompare(second.name);
    }
    return first.lastName.localeCompare(second.lastName) || first.firstName.localeCompare(second.firstName);
}

function renderYearbook() {
    const query = searchInput.value.trim().toLowerCase();
    visibleClassmates = classmates
        .filter((classmate) => classmate.searchText.includes(query))
        .sort((first, second) => compareClassmates(first, second, sortSelect.value));

    const cards = document.createDocumentFragment();
    visibleClassmates.forEach((classmate) => cards.appendChild(createCard(classmate)));
    yearbookGrid.replaceChildren(cards);

    yearbookStatus.textContent = visibleClassmates.length
        ? `Showing ${visibleClassmates.length} of ${classmates.length} classmates.`
        : "No classmates match your search.";
    randomButton.disabled = visibleClassmates.length < 2;
}

searchInput.addEventListener("input", renderYearbook);
sortSelect.addEventListener("change", renderYearbook);

randomButton.addEventListener("click", () => {
    const choices = visibleClassmates.filter((classmate) => classmate !== spotlightClassmate);
    const pool = choices.length ? choices : visibleClassmates;
    if (!pool.length) return;
    showSpotlight(pool[Math.floor(Math.random() * pool.length)], "Meet Someone New");
});

async function loadClassmates() {
    try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error(`The server returned HTTP ${response.status}.`);

        const introductions = await response.json();
        if (!introductions || typeof introductions !== "object" || Array.isArray(introductions)) {
            throw new Error("The server returned an unexpected response.");
        }

        classmates = Object.entries(introductions)
            .filter(([, record]) =>
                record &&
                record.introductionData &&
                typeof record.introductionData === "object" &&
                !Array.isArray(record.introductionData)
            )
            .map(([username, record]) => makeClassmate(username, record));

        if (!classmates.length) {
            yearbookStatus.textContent = "No classmate introductions are available yet.";
            return;
        }

        const newest = [...classmates].sort((first, second) =>
            compareClassmates(first, second, "newest")
        )[0];
        showSpotlight(newest, "Newest Arrival");
        renderYearbook();
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unexpected error.";
        yearbookStatus.textContent = `Unable to load introductions. ${message}`;
    }
}

loadClassmates();
