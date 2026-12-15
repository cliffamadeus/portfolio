fetch("portfolio.json")
    .then(response => {
        if (!response.ok) {
            throw new Error("Unable to load portfolio.json");
        }

        return response.json();
    })
    .then(data => {

        // =========================
        // FEDORA COLOR PALETTE
        // =========================

        const colors = {
            blue: "#3c6eb4",
            brightBlue: "#51a2da",
            green: "#4e9a06",
            yellow: "#c4a000",
            cyan: "#06989a",
            text: "#d3d7cf"
        };


        // =========================
        // PROFILE
        // =========================

        document.getElementById("name").textContent = data.name;

        document.getElementById("username").textContent =
            "cafevangelio@gmail.com";

        document.getElementById("about").textContent = data.about;


        // =========================
        // ASCII CHARACTER
        // =========================

        const asciiArt = String.raw`
 ___  __    ___  ________
|\  \|\  \ |\  \|\   __  \
\ \  \/  /|\ \  \ \  \|\  \
 \ \   ___  \ \  \ \   ____\
  \ \  \\ \  \ \  \ \  \___|__
   \ \__\\ \__\ \__\ \__\ |\__\
    \|__| \|__|\|__|\|__| \|__|




`;

        const asciiElement = document.getElementById("ascii-art");

        // Preserve original characters and spacing
        const formattedAscii = asciiArt
            .replace(/^\n/, "")
            .trimEnd();

        asciiElement.textContent = formattedAscii;

        // Fedora bright blue
        asciiElement.style.color = colors.brightBlue;


        // =========================
        // FIT ASCII CHARACTER
        // =========================

        function fitAsciiArt() {

            const container = document.querySelector(".ascii-container");

            const lines = formattedAscii.split("\n");

            const longestLine = Math.max(
                ...lines.map(line => line.length)
            );

            const availableWidth = container.clientWidth;

            // Monospace character width approximation
            const characterWidth = 0.6;

            // Calculate font size based on available width
            const fontSize =
                availableWidth / (longestLine * characterWidth);

            asciiElement.style.fontSize = `${fontSize}px`;
        }

        fitAsciiArt();

        window.addEventListener("resize", fitAsciiArt);


        // =========================
        // SYSTEM INFORMATION
        // =========================

        const systemInfo = document.getElementById("system-info");

        // Grab raw uptime from either top-level or inside data.system
        const rawUptime = data.uptime ?? data.system?.uptime;

        const system = {
            "Name": data.name,
            "Title": data.title,
            "Location": data.location,
            ...data.system
        };

        // Find existing "uptime" key (case-insensitive) and format it in place,
        // otherwise add it.
        const uptimeKey = Object.keys(system).find(
            key => key.toLowerCase() === "uptime"
        );

        if (uptimeKey) {
            system[uptimeKey] = formatUptime(rawUptime);
        } else {
            system["uptime"] = formatUptime(rawUptime);
        }

        Object.entries(system).forEach(([key, value]) => {

            const row = document.createElement("div");
            row.className = "system-row";

            const label = document.createElement("span");
            label.className = "system-label";
            label.textContent = `${key}:`;

            const content = document.createElement("span");
            content.className = "system-value";
            content.textContent = value;

            row.appendChild(label);
            row.appendChild(content);

            systemInfo.appendChild(row);

        });


        // =========================
        // LIVE UPTIME TICKER
        // =========================

        function refreshUptime() {

            const rows = systemInfo.querySelectorAll(".system-row");

            rows.forEach(row => {

                const label = row.querySelector(".system-label");
                if (!label) return;

                const key = label.textContent.replace(":", "").toLowerCase();

                if (key === "uptime") {
                    row.querySelector(".system-value").textContent =
                        formatUptime(rawUptime);
                }

            });
        }

        setInterval(refreshUptime, 1000);


        // =========================
        // SKILLS
        // =========================

        renderTags("skills", data.skills);


        // =========================
        // INTERESTS
        // =========================

        renderTags("interests", data.interests);


        // =========================
        // PROJECTS
        // =========================

        const projectsContainer =
            document.getElementById("projects");

        data.projects.forEach(project => {

            const projectElement = document.createElement("div");
            projectElement.className = "project";

            const title = document.createElement("h3");
            title.textContent = project.name;

            const description = document.createElement("p");
            description.textContent = project.description;

            const tech = document.createElement("div");
            tech.className = "project-tech";
            tech.textContent = project.tech.join(" | ");

            projectElement.appendChild(title);
            projectElement.appendChild(description);
            projectElement.appendChild(tech);

            projectsContainer.appendChild(projectElement);

        });


        // =========================
        // SOCIAL LINKS
        // =========================

        const linksContainer = document.getElementById("links");

        Object.entries(data.links).forEach(([name, url]) => {

            const link = document.createElement("a");

            link.href = url;
            link.textContent = `[ ${name} ]`;

            if (!url.startsWith("mailto:")) {
                link.target = "_blank";
                link.rel = "noopener noreferrer";
            }

            linksContainer.appendChild(link);

        });

    })
    
    .catch(error => {

        console.error(error);

        document.querySelector(".terminal-content").innerHTML = `
            <div class="command">
                <span class="user">cliff@fedora</span>
                <span class="path">:~$</span>
                <span class="command-text">error</span>
            </div>

            <p style="color: #cc0000;">
                Unable to load portfolio.json
            </p>
        `;

    });


// =========================
// REUSABLE TAG RENDERER
// =========================

function renderTags(elementId, items) {

    const container = document.getElementById(elementId);

    const tagList = document.createElement("div");
    tagList.className = "tag-list";

    items.forEach(item => {

        const tag = document.createElement("span");

        tag.className = "tag";
        tag.textContent = item;

        tagList.appendChild(tag);

    });

    container.appendChild(tagList);

}


// =========================
// UPTIME → YEARS OLD WITH TIME
// =========================

const MONTHS = {
    jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
    jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
};

function parseUptime(str) {

    if (!str) return null;

    const parts = String(str).toLowerCase().trim().split("-");
    if (parts.length !== 3) return null;

    const [mon, day, year] = parts;
    const monthIndex = MONTHS[mon.slice(0, 3)];

    if (monthIndex === undefined) return null;

    return new Date(
        parseInt(year, 10),
        monthIndex,
        parseInt(day, 10)
    );
}

function calculateAge(startDate) {

    const now = new Date();

    let years   = now.getFullYear() - startDate.getFullYear();
    let months  = now.getMonth()    - startDate.getMonth();
    let days    = now.getDate()     - startDate.getDate();
    let hours   = now.getHours()    - startDate.getHours();
    let minutes = now.getMinutes()  - startDate.getMinutes();
    let seconds = now.getSeconds()  - startDate.getSeconds();

    if (seconds < 0) { seconds += 60; minutes--; }
    if (minutes < 0) { minutes += 60; hours--; }
    if (hours   < 0) { hours   += 24; days--; }

    if (days < 0) {
        const prevMonthDays = new Date(
            now.getFullYear(),
            now.getMonth(),
            0
        ).getDate();

        days += prevMonthDays;
        months--;
    }

    if (months < 0) { months += 12; years--; }

    return { years, months, days, hours, minutes, seconds };
}

function formatUptime(str) {

    const start = parseUptime(str);
    if (!start || isNaN(start)) return "unknown";

    const { years, months, days, hours, minutes, seconds } =
        calculateAge(start);

    const pad = (n) => String(n).padStart(2, "0");

    const yearLabel  = years  === 1 ? "year"  : "Y";
    const monthLabel = months === 1 ? "month" : "M";
    const dayLabel   = days   === 1 ? "day"   : "D";

    return `${years}${yearLabel}${months}${monthLabel}${days}${dayLabel} ` +
           `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}