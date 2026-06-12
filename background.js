chrome.commands.onCommand.addListener(async (command) => {
  if (command === "open-cryptopad") {
    await openCryptoPad();
  }
});

chrome.action.onClicked.addListener(async () => {
  await openCryptoPad();
});

async function openCryptoPad() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;

  try {
    await chrome.tabs.sendMessage(tab.id, { action: "open-cryptopad" });
  } catch {
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["crypto-utils.js", "content.js"],
      });
      await chrome.scripting.insertCSS({
        target: { tabId: tab.id },
        files: ["content.css"],
      });
      await chrome.tabs.sendMessage(tab.id, { action: "open-cryptopad" });
    } catch (err) {
      console.error("CryptoPad: could not open modal", err);
    }
  }
}
