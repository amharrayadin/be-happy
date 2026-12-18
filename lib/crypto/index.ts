import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const KEY_BYTES = 32;
const ENCODED_KEY_BYTES = 44;
const IV_BYTES = 12;
const TAG_BYTES = 16;
export const CURRENT_KEK_VERSION = 1;

export type EncryptedValue = {
  ciphertext: string;
  iv: string;
  authTag: string;
};

function assertKey(key: Uint8Array): void {
  if (key.byteLength !== KEY_BYTES) throw new Error("Encryption keys must be exactly 32 bytes.");
}

function decodeBase64(value: string, expectedLength: number): Buffer {
  const decoded = Buffer.from(value, "base64");
  if (decoded.length !== expectedLength || decoded.toString("base64") !== value) {
    throw new Error("Encrypted data is malformed.");
  }
  return decoded;
}

function masterKey(): Buffer {
  const value = process.env.MASTER_KEY;
  if (!value) throw new Error("MASTER_KEY is required to protect user data keys.");

  const key = Buffer.from(value, "base64");
  if (key.length !== KEY_BYTES || key.toString("base64") !== value) {
    throw new Error("MASTER_KEY must be a canonical base64-encoded 32-byte key.");
  }
  return key;
}

export function generateDataKey(): Buffer {
  return randomBytes(KEY_BYTES);
}

export function encryptValue(plaintext: string, key: Uint8Array): EncryptedValue {
  assertKey(key);
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);

  return {
    ciphertext: ciphertext.toString("base64"),
    iv: iv.toString("base64"),
    authTag: cipher.getAuthTag().toString("base64"),
  };
}

export function decryptValue(value: EncryptedValue, key: Uint8Array): string {
  assertKey(key);
  const iv = decodeBase64(value.iv, IV_BYTES);
  const authTag = decodeBase64(value.authTag, TAG_BYTES);
  const ciphertext = Buffer.from(value.ciphertext, "base64");
  if (ciphertext.toString("base64") !== value.ciphertext) throw new Error("Encrypted data is malformed.");

  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
}

export function wrapDataKey(dataKey: Uint8Array): { wrappedDek: string; kekVersion: number } {
  assertKey(dataKey);
  const kek = masterKey();
  let encrypted: EncryptedValue;
  try {
    encrypted = encryptValue(Buffer.from(dataKey).toString("base64"), kek);
  } finally {
    kek.fill(0);
  }
  const wrappedDek = Buffer.concat([
    Buffer.from(encrypted.iv, "base64"),
    Buffer.from(encrypted.authTag, "base64"),
    Buffer.from(encrypted.ciphertext, "base64"),
  ]).toString("base64");

  return { wrappedDek, kekVersion: CURRENT_KEK_VERSION };
}

export function unwrapDataKey(wrappedDek: string, kekVersion: number): Buffer {
  if (kekVersion !== CURRENT_KEK_VERSION) throw new Error("The stored key uses an unsupported master-key version.");

  const packed = Buffer.from(wrappedDek, "base64");
  if (packed.length !== IV_BYTES + TAG_BYTES + ENCODED_KEY_BYTES || packed.toString("base64") !== wrappedDek) {
    throw new Error("The stored user key is malformed.");
  }
  const kek = masterKey();
  let dataKey: string;
  try {
    dataKey = decryptValue({
      iv: packed.subarray(0, IV_BYTES).toString("base64"),
      authTag: packed.subarray(IV_BYTES, IV_BYTES + TAG_BYTES).toString("base64"),
      ciphertext: packed.subarray(IV_BYTES + TAG_BYTES).toString("base64"),
    }, kek);
  } finally {
    kek.fill(0);
  }
  return decodeBase64(dataKey, KEY_BYTES);
}
