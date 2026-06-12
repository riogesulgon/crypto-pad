# 🔐 CryptoPad — Chrome Extension

Encrypt and decrypt text inline with a keyboard shortcut. Powered by AES-GCM + PBKDF2 via the Web Crypto API. Everything runs **100% client-side** — no servers, no telemetry.

## Features

✨ **Keyboard shortcut** (`Ctrl+Shift+E`) to open an inline modal on any page  
🔐 **AES-256-GCM** encryption with a user-supplied passphrase  
🔑 **PBKDF2-SHA256** key derivation (200,000 iterations)  
🎲 Random salt + IV per encryption — every ciphertext is unique  
↔️ **Encrypt & Decrypt** tabs in one modal  
📋 One-click **Copy** of the encrypted output  
💾 Optional passphrase persistence in `chrome.storage.local`  
✅ Fully offline — zero external requests  

## Installation

### Step 1: Load the Extension

1. Open Chrome and navigate to `chrome://extensions`
2. Enable **Developer mode** (toggle in top-right)
3. Click **Load unpacked**
4. Select this `CryptoPad` directory

The 🔐 CryptoPad icon will appear in your toolbar.

### Step 2 (Optional): Generate PNG Icons

If you want proper icons, install dependencies and generate PNGs:

```bash
npm install
node generate-icons.js
```

Then reload the extension in Chrome.

## Usage

| Action | How |
|--------|-----|
| **Open CryptoPad** | Press `Ctrl+Shift+E` or click the toolbar icon |
| **Encrypt text** | 1. Type your text 2. Enter a passphrase 3. Click **Encrypt** |
| **Decrypt text** | 1. Switch to **Decrypt** tab 2. Paste encrypted text 3. Enter passphrase 4. Click **Decrypt** |
| **Copy result** | Click the **📋 Copy** button |
| **Close modal** | Press `Escape` or click outside the card |
| **Quick action** | Press `Ctrl+Enter` / `Cmd+Enter` in the textarea |

## Customizing the Keyboard Shortcut

1. Go to `chrome://extensions/shortcuts`
2. Find **CryptoPad → Open CryptoPad modal**
3. Click and press your desired key combination

## Security Notes

🛡️ **Passphrase never leaves your device**  
🔒 **Stored locally only** in `chrome.storage.local` (not synced)  
🎲 **Random salt & IV** per encryption  
📦 **Output format**: `base64(salt[16] || iv[12] || ciphertext)`  
✔️ **Integrity guaranteed** via AES-GCM  

## Technical Details

| Property | Value |
|----------|-------|
| Cipher | AES-256-GCM |
| Key Derivation | PBKDF2-SHA256 |
| Iterations | 200,000 |
| Salt | 16 bytes random |
| IV | 12 bytes random |
| Encoding | Base64 |

## License

MIT
