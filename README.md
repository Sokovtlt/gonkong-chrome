# gonkong-chrome
gonkong extension

Как открыть popup

Нажимаешь на иконку расширения возле адресной строки Chrome.

Как посмотреть базу

Открой:
chrome://extensions

→ твоё расширение
→ Service Worker
→ Inspect

И в консоли:
chrome.storage.local.get(null, console.log)

Как очистить базу

chrome.storage.local.clear()