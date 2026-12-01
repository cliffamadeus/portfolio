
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

        const system = {
            "Name": data.name,
            "Title": data.title,
            "Location": data.location,
            ...data.system
        };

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
