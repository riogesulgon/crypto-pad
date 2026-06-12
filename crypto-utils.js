(function () {
  "use strict";

  const PBKDF2_ITERATIONS = 200_000;
  const SALT_LENGTH = 16;
  const IV_LENGTH = 12;

  function bufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = "";
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  function base64ToBuffer(b64) {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  async function deriveKey(passphrase, salt) {
    const encoder = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      encoder.encode(passphrase),
      { name: "PBKDF2" },
      false,
      ["deriveKey"]
    );
    return crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt,
        iterations: PBKDF2_ITERATIONS,
        hash: "SHA-256",
      },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }

  async function encryptText(passphrase, plaintext) {
    if (!passphrase) throw new Error("Passphrase is required.");
    if (!plaintext) throw new Error("Text to encrypt is required.");

    const salt = crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
    const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
    const key = await deriveKey(passphrase, salt);

    const encrypted = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      new TextEncoder().encode(plaintext)
    );

    const result = new Uint8Array(SALT_LENGTH + IV_LENGTH + encrypted.byteLength);
    result.set(salt, 0);
    result.set(iv, SALT_LENGTH);
    result.set(new Uint8Array(encrypted), SALT_LENGTH + IV_LENGTH);

    return bufferToBase64(result.buffer);
  }

  async function decryptText(passphrase, ciphertextB64) {
    if (!passphrase) throw new Error("Passphrase is required.");
    if (!ciphertextB64) throw new Error("Ciphertext is required.");

    let bytes;
    try {
      bytes = base64ToBuffer(ciphertextB64.trim());
    } catch {
      throw new Error("Invalid ciphertext - not valid base64.");
    }

    if (bytes.byteLength <= SALT_LENGTH + IV_LENGTH) {
      throw new Error("Invalid ciphertext - data too short.");
    }

    const salt = bytes.slice(0, SALT_LENGTH);
    const iv = bytes.slice(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
    const ciphertext = bytes.slice(SALT_LENGTH + IV_LENGTH);
    const key = await deriveKey(passphrase, salt);

    let decrypted;
    try {
      decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ciphertext);
    } catch {
      throw new Error("Decryption failed - wrong passphrase or corrupted data.");
    }

    return new TextDecoder().decode(decrypted);
  }

  window.CryptoPad = { encryptText, decryptText };
})();
