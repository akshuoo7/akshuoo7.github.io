const form = document.getElementById("form");
const coursesContainer = document.getElementById("courses");
const addCourseButton = document.getElementById("addCourse");
const clearButton = document.getElementById("clearForm");
const pictureInput = document.getElementById("picture");
const picturePreview = document.getElementById("picturePreview");
const defaultPicture = "images/profile.jpg";
let previewObjectUrl;

const existingCourses = [
    ["ITIS", "3135", "Front-end Web Application Development", "To master core web technologies and build modern interactive interfaces."],
    ["ITSC", "3160", "Database Design & Implementation", "To understand how to structure, query, and maintain relational databases for backend applications."],
    ["ITAI", "4160", "Database & Cloud for AI", "To learn scalable data infrastructure and cloud services designed for hosting AI models."],
    ["ITAI", "1600", "AI Literacy for Professional Success", "To gain a foundational understanding of practical AI applications in professional settings."],
    ["ITCS", "3156", "Intro to Machine Learning", "To learn algorithmic foundations and statistical methods behind modern machine learning models."],
    ["ITSC", "3688", "CS & AI: Ethics, Society & Comm", "To examine the social impact and ethical considerations of building autonomous AI systems."]
];

function createCourseEntry(courseNumber) {
    const entry = document.createElement("div");
    entry.className = "course-entry";
    entry.innerHTML = `
        <h4>Course ${courseNumber}</h4>
        <label>Department:
            <input type="text" name="department" placeholder="Department" required>
        </label>
        <label>Course Number:
            <input type="text" name="courseNumber" placeholder="Course number" required>
        </label>
        <label>Course Title:
            <input type="text" name="courseTitle" placeholder="Course title" required>
        </label>
        <label>Reason for Taking:
            <textarea name="reasonForTaking" placeholder="Why are you taking this course?" required></textarea>
        </label>
        <button type="button" class="remove-course">Delete Course</button>
    `;
    return entry;
}

coursesContainer.innerHTML = "";
existingCourses.forEach((course, index) => {
    const entry = createCourseEntry(index + 1);
    entry.querySelector('[name="department"]').value = course[0];
    entry.querySelector('[name="courseNumber"]').value = course[1];
    entry.querySelector('[name="courseTitle"]').value = course[2];
    entry.querySelector('[name="reasonForTaking"]').value = course[3];
    coursesContainer.appendChild(entry);
});

const defaultCoursesHtml = coursesContainer.innerHTML;

function renumberCourses() {
    [...coursesContainer.querySelectorAll(".course-entry")].forEach((entry, index) => {
        entry.querySelector("h4").textContent = `Course ${index + 1}`;
    });
}

addCourseButton.addEventListener("click", () => {
    const count = coursesContainer.querySelectorAll(".course-entry").length;
    coursesContainer.appendChild(createCourseEntry(count + 1));
});

coursesContainer.addEventListener("click", (event) => {
    if (!event.target.classList.contains("remove-course")) return;
    const entries = coursesContainer.querySelectorAll(".course-entry");
    if (entries.length === 1) {
        entries[0].querySelectorAll("input, textarea").forEach((field) => {
            field.value = "";
        });
    } else {
        event.target.closest(".course-entry").remove();
        renumberCourses();
    }
});

clearButton.addEventListener("click", () => {
    form.querySelectorAll("input, textarea, select").forEach((field) => {
        field.value = "";
    });
    picturePreview.src = defaultPicture;
    picturePreview.alt = "Akshat Kumar Picture";
    if (previewObjectUrl) {
        URL.revokeObjectURL(previewObjectUrl);
        previewObjectUrl = undefined;
    }

    const entries = [...coursesContainer.querySelectorAll(".course-entry")];
    if (entries.length > 1) {
        entries.slice(1).forEach((entry) => entry.remove());
    }
});

form.addEventListener("reset", () => {
    window.setTimeout(() => {
        coursesContainer.innerHTML = defaultCoursesHtml;
        renumberCourses();
        picturePreview.src = defaultPicture;
        picturePreview.alt = "Akshat Kumar Picture";
        if (previewObjectUrl) {
            URL.revokeObjectURL(previewObjectUrl);
            previewObjectUrl = undefined;
        }
    }, 0);
});

pictureInput.addEventListener("change", () => {
    const file = pictureInput.files[0];
    if (previewObjectUrl) {
        URL.revokeObjectURL(previewObjectUrl);
        previewObjectUrl = undefined;
    }
    if (!file) {
        picturePreview.src = defaultPicture;
        picturePreview.alt = "Akshat Kumar Picture";
        return;
    }

    previewObjectUrl = URL.createObjectURL(file);
    picturePreview.src = previewObjectUrl;
    picturePreview.alt = "Preview of the selected picture";
});

function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = value;
    return element.innerHTML;
}

function collectFormData() {
    const data = new FormData(form);
    const get = (name) => (data.get(name) || "").toString().trim();
    const courses = [...coursesContainer.querySelectorAll(".course-entry")].map((entry) => ({
        department: entry.querySelector('[name="department"]').value.trim(),
        courseNumber: entry.querySelector('[name="courseNumber"]').value.trim(),
        courseTitle: entry.querySelector('[name="courseTitle"]').value.trim(),
        reasonForTaking: entry.querySelector('[name="reasonForTaking"]').value.trim()
    }));

    return {
        firstName: get("firstName"),
        middleName: get("middleName"),
        nickname: get("nickname"),
        lastName: get("lastName"),
        acknowledgment: get("acknowledgment"),
        acknowledgmentDate: get("acknowledgmentDate"),
        prettyNameDivider: get("prettyNameDivider"),
        adjectives: get("adjectives"),
        animal: get("animal"),
        img: "images/profile.jpg",
        pictureAlt: get("pictureAlt"),
        caption: get("caption"),
        personalInfo: {
            statement: get("statement"),
            personalBackground: get("personalBackground"),
            professionalBackground: get("professionalBackground"),
            academicBackground: get("academicBackground"),
            primaryWorkComputer: get("primaryWorkComputer"),
            primaryWorkLocation: get("primaryWorkLocation"),
            alternateComputerLocation: get("alternateComputerLocation")
        },
        courses,
        quote: get("quote"),
        quoteAuthor: get("quoteAuthor"),
        funnyItem: get("funnyItem"),
        somethingToShare: get("somethingToShare"),
        footerLinks: [
            { label: "CLT Web", url: get("linkCLT") },
            { label: "GitHub.io", url: get("linkGitHubIO") },
            { label: "GitHub", url: get("linkGitHub") },
            { label: "freeCodeCamp", url: get("linkFCC") },
            { label: "Codecademy", url: get("linkCodecademy") },
            { label: "LinkedIn", url: get("linkLinkedIn") }
        ]
    };
}

function escapeXml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

function generateXml(data) {
    const courseXml = data.courses.map((course) => `
    <course>
        <department>${escapeXml(course.department)}</department>
        <courseNumber>${escapeXml(course.courseNumber)}</courseNumber>
        <courseTitle>${escapeXml(course.courseTitle)}</courseTitle>
        <reasonForTaking>${escapeXml(course.reasonForTaking)}</reasonForTaking>
    </course>`).join("");

    const linkXml = data.footerLinks.map((link) =>
        `\n        <link label="${escapeXml(link.label)}">${escapeXml(link.url)}</link>`
    ).join("");

    return `<?xml version="1.0" encoding="UTF-8"?>
<introduction>
    <firstName>${escapeXml(data.firstName)}</firstName>
    <middleName>${escapeXml(data.middleName)}</middleName>
    <nickname>${escapeXml(data.nickname)}</nickname>
    <lastName>${escapeXml(data.lastName)}</lastName>
    <acknowledgment>${escapeXml(data.acknowledgment)}</acknowledgment>
    <acknowledgmentDate>${escapeXml(data.acknowledgmentDate)}</acknowledgmentDate>
    <prettyNameDivider>${escapeXml(data.prettyNameDivider)}</prettyNameDivider>
    <adjectives>${escapeXml(data.adjectives)}</adjectives>
    <animal>${escapeXml(data.animal)}</animal>
    <img>${escapeXml(data.img)}</img>
    <pictureAlt>${escapeXml(data.pictureAlt)}</pictureAlt>
    <caption>${escapeXml(data.caption)}</caption>
    <personalInfo>
        <statement>${escapeXml(data.personalInfo.statement)}</statement>
        <personalBackground>${escapeXml(data.personalInfo.personalBackground)}</personalBackground>
        <professionalBackground>${escapeXml(data.personalInfo.professionalBackground)}</professionalBackground>
        <academicBackground>${escapeXml(data.personalInfo.academicBackground)}</academicBackground>
        <primaryWorkComputer>${escapeXml(data.personalInfo.primaryWorkComputer)}</primaryWorkComputer>
        <primaryWorkLocation>${escapeXml(data.personalInfo.primaryWorkLocation)}</primaryWorkLocation>
        <alternateComputerLocation>${escapeXml(data.personalInfo.alternateComputerLocation)}</alternateComputerLocation>
    </personalInfo>
    <courses>${courseXml}
    </courses>
    <quote>${escapeXml(data.quote)}</quote>
    <quoteAuthor>${escapeXml(data.quoteAuthor)}</quoteAuthor>
    <funnyItem>${escapeXml(data.funnyItem)}</funnyItem>
    <somethingToShare>${escapeXml(data.somethingToShare)}</somethingToShare>
    <footerLinks>${linkXml}
    </footerLinks>
</introduction>`;
}

function renderIntroduction(data, pictureSource, includeResetLink = true) {
    const prettyName = [data.firstName, data.middleName, data.nickname, data.lastName]
        .filter(Boolean).map(escapeHtml).join(" ");
    const courseItems = data.courses.map((course) => {
        const label = `${escapeHtml(course.department)}${escapeHtml(course.courseNumber)} - ${escapeHtml(course.courseTitle)}`;
        const courseName = course.department === "ITIS" && course.courseNumber === "3135"
            ? `<a href="contract.html">${label}</a>`
            : label;
        return `<li>
                        <strong>${courseName}:</strong>
                        ${escapeHtml(course.reasonForTaking)}
                    </li>`;
    }).join("\n                    ");

    return `
            <h6>${prettyName} ${escapeHtml(data.prettyNameDivider)} ${escapeHtml(data.adjectives)} ${escapeHtml(data.animal)}</h6>
            <figure>
                <img src="${escapeHtml(pictureSource)}" alt="${escapeHtml(data.pictureAlt)}">
                <figcaption>${escapeHtml(data.caption)}</figcaption>
            </figure>

            <h3><strong>Personal Background:</strong></h3>
            <p>${escapeHtml(data.personalInfo.statement)}</p>
            <p>${escapeHtml(data.personalInfo.personalBackground)}</p>

            <h3><strong>Professional Background:</strong></h3>
            <p>${escapeHtml(data.personalInfo.professionalBackground)}</p>

            <h3><strong>Academic Background:</strong></h3>
            <p>${escapeHtml(data.personalInfo.academicBackground)}</p>

            <h3>Computer and Work Locations</h3>
            <ul>
                <li><strong>Primary work computer:</strong> ${escapeHtml(data.personalInfo.primaryWorkComputer)}</li>
                <li><strong>Primary work location:</strong> ${escapeHtml(data.personalInfo.primaryWorkLocation)}</li>
                <li><strong>Alternate computer and location:</strong> ${escapeHtml(data.personalInfo.alternateComputerLocation)}</li>
            </ul>

            <h3><strong>Courses I'm Taking:</strong></h3>
            <ul>
                <li><strong>Current Courses:</strong>
                    <ol>
                    ${courseItems}
                    </ol>
                </li>
            </ul>

            <blockquote>
                ${escapeHtml(data.quote)}
                <cite>${escapeHtml(data.quoteAuthor)}</cite>
            </blockquote>
            ${includeResetLink ? '<p><a href="intro_form.html">Reset and create another introduction</a></p>' : ""}
        `;
}

function updateFooterLinks(links) {
    const update = () => {
        const footerLinks = document.querySelector(".footer-links");
        if (!footerLinks) return false;
        footerLinks.innerHTML = links.map((link) =>
            `<a href="${escapeHtml(link.url)}">${escapeHtml(link.label)}</a>`
        ).join(" | ");
        return true;
    };

    if (update()) return;

    const footerPlaceholder = document.querySelector('[data-include="components/footer.html"]');
    if (!footerPlaceholder) {
        throw new Error("Footer include placeholder not found.");
    }

    const observer = new MutationObserver(() => {
        if (update()) observer.disconnect();
    });
    observer.observe(footerPlaceholder, { childList: true, subtree: true });
}

const output = document.getElementById("generatedOutput");

document.getElementById("generateJson").addEventListener("click", () => {
    output.textContent = JSON.stringify(collectFormData(), null, 2);
});

document.getElementById("generateXml").addEventListener("click", () => {
    output.textContent = generateXml(collectFormData());
});

document.getElementById("generateHtml").addEventListener("click", () => {
    const data = collectFormData();
    output.textContent = `<h2>Introduction</h2>\n${renderIntroduction(data, data.img, false)}`;
});

form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const data = collectFormData();
    const pictureFile = pictureInput.files[0];
    const buildResult = (pictureSource) => {
        updateFooterLinks(data.footerLinks);
        form.outerHTML = renderIntroduction(data, pictureSource);
    };

    if (pictureFile && pictureFile.size > 0) {
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result !== "string") {
                throw new Error("Could not read the selected picture.");
            }
            buildResult(reader.result);
        };
        reader.readAsDataURL(pictureFile);
    } else {
        buildResult(data.img);
    }
});
