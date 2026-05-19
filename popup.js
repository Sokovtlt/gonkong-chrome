const STORAGE_KEY = "gonkong_users";

const exportBtn = document.getElementById("exportBtn");
const importBtn = document.getElementById("importBtn");
const clearBtn = document.getElementById("clearBtn");
const fileInput = document.getElementById("fileInput");
const statusDiv = document.getElementById("status");

function setStatus(text) {
    statusDiv.textContent = text;
}

exportBtn.onclick = () => {

    chrome.storage.local.get([STORAGE_KEY], result => {

        const data = result[STORAGE_KEY] || {};

        const blob = new Blob(
            [JSON.stringify(data, null, 2)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");

        a.href = url;

        a.download = "gonkong_users.json";

        a.click();

        URL.revokeObjectURL(url);

        setStatus("Export completed");
    });
};

importBtn.onclick = () => {
    fileInput.click();
};

fileInput.onchange = event => {

    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = e => {

        try {

            const importedData =
                JSON.parse(e.target.result);

            chrome.storage.local.set({
                [STORAGE_KEY]: importedData
            }, () => {

                setStatus("Import completed");
            });

        } catch (err) {

            setStatus("Invalid JSON");
        }
    };

    reader.readAsText(file);
};

clearBtn.onclick = () => {

    chrome.storage.local.remove(STORAGE_KEY, () => {

        setStatus("Database cleared");
    });
};