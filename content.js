(function () {
  "use strict";

  let modalRoot = null;
  let currentTab = "encrypt";

  chrome.runtime.onMessage.addListener((message) => {
    if (message.action === "open-cryptopad") {
      openModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toUpperCase() === "E") {
      e.preventDefault();
      e.stopPropagation();
      openModal();
    }
  }, true);

  async function openModal() {
    if (modalRoot) {
      modalRoot.style.display = "flex";
      getEl("cryptopad-input").focus();
      return;
    }

    const stored = await new Promise((resolve) => {
      chrome.storage.local.get(["cryptopad_passphrase"], resolve);
    });
    const savedPassphrase = stored.cryptopad_passphrase || "";

    modalRoot = document.createElement("div");
    modalRoot.id = "cryptopad-overlay";
    modalRoot.setAttribute("role", "dialog");
    modalRoot.setAttribute("aria-modal", "true");
    modalRoot.setAttribute("aria-label", "CryptoPad");
    modalRoot.innerHTML = buildModalHTML(savedPassphrase);
    document.body.appendChild(modalRoot);

    wireEvents();
    getEl("cryptopad-input").focus();
  }

  function buildModalHTML(savedPassphrase) {
    return `
      <div class="cryptopad-card" role="document">
        <header class="cryptopad-header">
          <span class="cryptopad-title">🔐 CryptoPad</span>
          <button class="cryptopad-close" id="cryptopad-close" aria-label="Close">×</button>
        </header>
        <div class="cryptopad-tabs" role="tablist">
          <button class="cryptopad-tab cryptopad-tab--active" id="cryptopad-tab-encrypt"
            role="tab" aria-selected="true" data-tab="encrypt">Encrypt</button>
          <button class="cryptopad-tab" id="cryptopad-tab-decrypt"
            role="tab" aria-selected="false" data-tab="decrypt">Decrypt</button>
        </div>
        <div class="cryptopad-body">
          <label class="cryptopad-label" for="cryptopad-passphrase">Passphrase</label>
          <div class="cryptopad-pass-row">
            <input class="cryptopad-input-field" type="password" id="cryptopad-passphrase"
              placeholder="Enter passphrase..." value="${escapeAttr(savedPassphrase)}"
              autocomplete="off" spellcheck="false" />
            <button class="cryptopad-toggle-pass" id="cryptopad-toggle-pass"
              aria-label="Show passphrase" title="Show / hide passphrase">👁</button>
          </div>
          <div class="cryptopad-remember-row">
            <label class="cryptopad-checkbox-label">
              <input type="checkbox" id="cryptopad-remember" ${savedPassphrase ? "checked" : ""}/>
              Remember passphrase
            </label>
          </div>
          <label class="cryptopad-label" for="cryptopad-input" id="cryptopad-input-label">Text to encrypt</label>
          <textarea class="cryptopad-input-field cryptopad-textarea" id="cryptopad-input"
            placeholder="Type or paste text here..." rows="5" spellcheck="false"></textarea>
          <div class="cryptopad-error" id="cryptopad-error" style="display:none;"></div>
          <button class="cryptopad-btn cryptopad-btn--primary" id="cryptopad-action">Encrypt</button>
          <div class="cryptopad-result-block" id="cryptopad-result-block" style="display:none;">
            <label class="cryptopad-label" for="cryptopad-output" id="cryptopad-output-label">Encrypted output</label>
            <textarea class="cryptopad-input-field cryptopad-textarea cryptopad-output"
              id="cryptopad-output" readonly rows="5" spellcheck="false"></textarea>
            <button class="cryptopad-btn cryptopad-btn--copy" id="cryptopad-copy">📋 Copy</button>
          </div>
        </div>
        <div class="cryptopad-toast" id="cryptopad-toast">✅ Copied!</div>
      </div>
    `;
  }

  function wireEvents() {
    getEl("cryptopad-close").addEventListener("click", closeModal);
    modalRoot.addEventListener("click", (e) => { if (e.target === modalRoot) closeModal(); });
    document.addEventListener("keydown", handleEscape, true);
    getEl("cryptopad-tab-encrypt").addEventListener("click", () => switchTab("encrypt"));
    getEl("cryptopad-tab-decrypt").addEventListener("click", () => switchTab("decrypt"));
    getEl("cryptopad-action").addEventListener("click", handleAction);
    getEl("cryptopad-input").addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        handleAction();
      }
    });
    getEl("cryptopad-copy").addEventListener("click", handleCopy);
    getEl("cryptopad-toggle-pass").addEventListener("click", () => {
      const field = getEl("cryptopad-passphrase");
      const btn = getEl("cryptopad-toggle-pass");
      if (field.type === "password") {
        field.type = "text";
        btn.textContent = "🙈";
        btn.setAttribute("aria-label", "Hide passphrase");
      } else {
        field.type = "password";
        btn.textContent = "👁";
        btn.setAttribute("aria-label", "Show passphrase");
      }
    });
  }

  function handleEscape(e) { if (e.key === "Escape") closeModal(); }

  function closeModal() {
    if (modalRoot) {
      document.removeEventListener("keydown", handleEscape, true);
      modalRoot.remove();
      modalRoot = null;
    }
  }

  function switchTab(tab) {
    currentTab = tab;
    const encBtn = getEl("cryptopad-tab-encrypt");
    const decBtn = getEl("cryptopad-tab-decrypt");
    const actionBtn = getEl("cryptopad-action");
    const inputLabel = getEl("cryptopad-input-label");
    const inputArea = getEl("cryptopad-input");
    const resultBlock = getEl("cryptopad-result-block");
    const outputLabel = getEl("cryptopad-output-label");
    const errorEl = getEl("cryptopad-error");

    resultBlock.style.display = "none";
    errorEl.style.display = "none";
    inputArea.value = "";
    getEl("cryptopad-output").value = "";

    if (tab === "encrypt") {
      encBtn.classList.add("cryptopad-tab--active");
      encBtn.setAttribute("aria-selected", "true");
      decBtn.classList.remove("cryptopad-tab--active");
      decBtn.setAttribute("aria-selected", "false");
      actionBtn.textContent = "Encrypt";
      inputLabel.textContent = "Text to encrypt";
      outputLabel.textContent = "Encrypted output";
      inputArea.placeholder = "Type or paste text here...";
    } else {
      decBtn.classList.add("cryptopad-tab--active");
      decBtn.setAttribute("aria-selected", "true");
      encBtn.classList.remove("cryptopad-tab--active");
      encBtn.setAttribute("aria-selected", "false");
      actionBtn.textContent = "Decrypt";
      inputLabel.textContent = "Ciphertext to decrypt";
      outputLabel.textContent = "Decrypted plaintext";
      inputArea.placeholder = "Paste encrypted text here...";
    }
    inputArea.focus();
  }

  async function handleAction() {
    const passphrase = getEl("cryptopad-passphrase").value.trim();
    const input = getEl("cryptopad-input").value;
    const errorEl = getEl("cryptopad-error");
    const resultBlock = getEl("cryptopad-result-block");
    const outputEl = getEl("cryptopad-output");
    const actionBtn = getEl("cryptopad-action");

    errorEl.style.display = "none";
    resultBlock.style.display = "none";

    try {
      actionBtn.disabled = true;
      actionBtn.textContent = currentTab === "encrypt" ? "Encrypting..." : "Decrypting...";

      const remember = getEl("cryptopad-remember").checked;
      await new Promise((resolve) => {
        chrome.storage.local.set({ cryptopad_passphrase: remember ? passphrase : "" }, resolve);
      });

      let result;
      if (currentTab === "encrypt") {
        result = await window.CryptoPad.encryptText(passphrase, input);
      } else {
        result = await window.CryptoPad.decryptText(passphrase, input);
      }

      outputEl.value = result;
      resultBlock.style.display = "block";
      outputEl.select();
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.style.display = "block";
    } finally {
      actionBtn.disabled = false;
      actionBtn.textContent = currentTab === "encrypt" ? "Encrypt" : "Decrypt";
    }
  }

  async function handleCopy() {
    const output = getEl("cryptopad-output").value;
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      showToast();
    } catch {
      getEl("cryptopad-output").select();
      document.execCommand("copy");
      showToast();
    }
  }

  function showToast() {
    const toast = getEl("cryptopad-toast");
    toast.classList.add("cryptopad-toast--visible");
    setTimeout(() => toast.classList.remove("cryptopad-toast--visible"), 2000);
  }

  function getEl(id) { return document.getElementById(id); }

  function escapeAttr(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
})();
