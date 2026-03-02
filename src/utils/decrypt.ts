import CryptoJS from "crypto-js";

const secretKeyString = process.env.SECRET_KEY || "1234567890123456";
const SECRET_KEY = CryptoJS.enc.Utf8.parse(secretKeyString);

export const decryptApiKey = (encryptedKey: string) => {
    if (!encryptedKey || encryptedKey === "DECRYPTION_ERROR") {
        return "";
    }

    try {
        // Step 1: Convert URL-safe Base64 → Standard Base64
        let base64str = encryptedKey
            .replace(/-/g, "+")
            .replace(/_/g, "/");

        // Step 2: Add '=' padding
        base64str += "=".repeat((4 - (base64str.length % 4)) % 4);

        // Step 3: AES-128-ECB Decryption
        const decrypted = CryptoJS.AES.decrypt(base64str, SECRET_KEY, {
            mode: CryptoJS.mode.ECB,
            padding: CryptoJS.pad.Pkcs7,
        });

        // Step 4: Convert bytes → UTF-8 string
        return decrypted.toString(CryptoJS.enc.Utf8);
    } catch (error) {
        console.error("Failed to decrypt API key:", error);
        return "";
    }
};

export const encryptApiKey = (plainKey: string) => {
    if (!plainKey) return "";

    try {
        // Step 1: AES-128-ECB Encryption
        const encrypted = CryptoJS.AES.encrypt(plainKey, SECRET_KEY, {
            mode: CryptoJS.mode.ECB,
            padding: CryptoJS.pad.Pkcs7,
        });

        // Step 2: Convert to URL-safe Base64
        let base64str = encrypted.toString();
        return base64str
            .replace(/\+/g, "-")
            .replace(/\//g, "_")
            .replace(/=+$/, "");
    } catch (error) {
        console.error("Failed to encrypt API key:", error);
        return "";
    }
};
