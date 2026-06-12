(async function () {
  "use strict";

  const passphraseEl = document.getElementById("popup-passphrase");
  const toggleBtn = document.getElementById("popup-toggle");
  const saveBtn = document.getElementById("popup-save");
  const savedMsg = document.getElementById("popup-saved");
  const shortcutsLink = document.getElementById("popup-shortcuts-link");

  const stored = await new Promise((resolve) => {
    chrome.storage.local.get(["cryptopad_passphrase"], resolve);
  });
  passphraseEl.value = stored.cryptopad_passphrase || "";

  toggleBtn.addEventListener("click", () => {
    if (passphraseEl.type === "password") {
      passphraseEl.type = "text";
      toggleBtn.textContent = "🙈";
    } else {
      passphraseEl.type = "password";
      toggleBtn.textContent = "👁";
    }
  });

  saveBtn.addEventListener("click", async () => {
    await new Promise((resolve) => {
      chrome.storage.local.set({ cryptopad_passphrase: passphraseEl.value }, resolve);
    });
    savedMsg.style.display = "block";
    setTimeout(() => (savedMsg.style.display = "none"), 2000);
  });

  shortcutsLink.addEventListener("click", (e) => {
    e.preventDefault();
    chrome.tabs.create({ url: "chrome://extensions/shortcuts" });
  });
})();
