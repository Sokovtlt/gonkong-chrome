let usersData = {};

async function loadUsers() {
    try {
        const url = chrome.runtime.getURL("users.json");
        const response = await fetch(url);
        const data = await response.json();

        usersData = data.users || {};

        console.log("Users loaded:", usersData);
    } catch (e) {
        console.error("Ошибка загрузки users.json", e);
    }
}

function replaceBlockedText() {
    const elements = document.querySelectorAll("div");

    elements.forEach(el => {
        if (!el.textContent) return;

        if (el.textContent.includes("заблокировал вас")) {

            el.innerHTML = el.innerHTML.replace(
                /заблокировал вас/g,
                "тупой долбоёб"
            );
        }
    });
}

function processUserLinks() {

    const links = document.querySelectorAll('a[href*="gonkong.me/u/"]');

    links.forEach(link => {

        if (link.dataset.aliasProcessed) return;

        const match = link.href.match(/\/u\/(\d+)-/);

        if (!match) return;

        const userId = match[1];

        if (!usersData[userId]) return;

        const aliases = Object.values(usersData[userId]);

        if (!aliases.length) return;

        const aliasSpan = document.createElement("span");
        aliasSpan.className = "gonkong-aliases";
        aliasSpan.textContent = `[${aliases.join(" | ")}]`;

        const nameDiv = link.querySelector(".font-medium");

        if (nameDiv) {
            nameDiv.appendChild(aliasSpan);
        }

        link.dataset.aliasProcessed = "1";
    });
}

async function init() {

    await loadUsers();

    replaceBlockedText();
    processUserLinks();

    const observer = new MutationObserver(() => {
        replaceBlockedText();
        processUserLinks();
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

init();