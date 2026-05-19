const STORAGE_KEY = "gonkong_users";

async function getUsers() {
    return new Promise(resolve => {
        chrome.storage.local.get([STORAGE_KEY], result => {
            resolve(result[STORAGE_KEY] || {});
        });
    });
}

async function saveUsers(users) {
    return new Promise(resolve => {
        chrome.storage.local.set({
            [STORAGE_KEY]: users
        }, resolve);
    });
}

function extractUserId(url) {
    const match = url.match(/\/u\/(\d+)-/);
    return match ? match[1] : null;
}

async function processUsers() {

    const users = await getUsers();

    const links = document.querySelectorAll('a[href*="/u/"]');

    let changed = false;

    links.forEach(link => {

        if (link.dataset.processed) return;

        const userId = extractUserId(link.href);

        if (!userId) return;

        const nameElement = link.querySelector(".font-medium");

        if (!nameElement) return;

        const currentName = nameElement.textContent.trim();

        // Если юзера ещё нет
        if (!users[userId]) {
            users[userId] = {
                1: currentName
            };

            changed = true;
        } else {

            // Получаем все существующие ники
            const existingNames = Object.values(users[userId]);

            // Если текущего ника нет → добавляем
            if (!existingNames.includes(currentName)) {

                const nextIndex =
                    Math.max(...Object.keys(users[userId]).map(Number)) + 1;

                users[userId][nextIndex] = currentName;

                changed = true;
            }
        }

        // Показываем алиасы кроме текущего
        const aliases = Object
            .values(users[userId])
            .filter(name => name !== currentName);

        if (aliases.length > 0) {

            const span = document.createElement("span");

            span.className = "gonkong-aliases";

            span.textContent =
                ` [${aliases.join(" | ")}]`;

            nameElement.appendChild(span);
        }

        link.dataset.processed = "1";
    });

    if (changed) {
        await saveUsers(users);

        console.log("Users updated", users);
    }
}

function replaceBlockedText() {

    document.querySelectorAll("div").forEach(el => {

        if (!el.textContent) return;

        if (el.textContent.includes("заблокировал вас")) {

            el.innerHTML = el.innerHTML.replace(
                /заблокировал вас/g,
                "тупой долбоёб"
            );
        }
    });
}

async function init() {

    await processUsers();

    replaceBlockedText();

    const observer = new MutationObserver(async () => {

        await processUsers();

        replaceBlockedText();
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

init();