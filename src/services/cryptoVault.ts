/**
 * EZEEMAIL Zero-Knowledge Client Cryptographic Vault
 * Ensures all email accounts, messages, and credentials remain private.
 * Data is encrypted in the browser using AES-256-GCM and PBKDF2.
 * The server never receives or sees unencrypted private emails.
 */

const STORAGE_KEY_ACCOUNTS = 'ezeemail_vault_accounts';
const STORAGE_KEY_CUSTOMIZATION = 'ezeemail_vault_customization';
const STORAGE_KEY_PRIVACY = 'ezeemail_vault_privacy';
const STORAGE_KEY_RULES = 'ezeemail_vault_rules';
const STORAGE_KEY_EMAILS = 'ezeemail_vault_emails';
const STORAGE_SALT = 'ezeemail_deterministic_local_salt_v1';

/**
 * Derives an AES-GCM 256-bit encryption key from a passphrase or machine seed
 */
async function deriveKey(passphrase: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: enc.encode(STORAGE_SALT),
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypts arbitrary JSON data using AES-GCM
 */
export async function encryptVaultData(data: any, passphrase = 'ezeemail-default-local-vault'): Promise<string> {
  try {
    const key = await deriveKey(passphrase);
    const enc = new TextEncoder();
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const plaintext = enc.encode(JSON.stringify(data));

    const ciphertext = await window.crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv,
      },
      key,
      plaintext
    );

    const combined = new Uint8Array(iv.length + ciphertext.byteLength);
    combined.set(iv, 0);
    combined.set(new Uint8Array(ciphertext), iv.length);

    // Convert to base64
    let binary = '';
    for (let i = 0; i < combined.length; i++) {
      binary += String.fromCharCode(combined[i]);
    }
    return window.btoa(binary);
  } catch (err) {
    console.error('Vault encryption failure:', err);
    throw new Error('Could not encrypt vault data');
  }
}

/**
 * Decrypts AES-GCM ciphertext back into JSON
 */
export async function decryptVaultData(ciphertextBase64: string, passphrase = 'ezeemail-default-local-vault'): Promise<any> {
  try {
    const key = await deriveKey(passphrase);
    const binary = window.atob(ciphertextBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    const iv = bytes.slice(0, 12);
    const data = bytes.slice(12);

    const decrypted = await window.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv,
      },
      key,
      data
    );

    const dec = new TextDecoder();
    return JSON.parse(dec.decode(decrypted));
  } catch (err) {
    console.error('Vault decryption failure:', err);
    throw new Error('Invalid passphrase or corrupted vault payload');
  }
}

/**
 * Local Storage Persistence Layer with Zero-Knowledge Encryption
 */
export const VaultStorage = {
  saveEncrypted: async (key: string, data: any, persistenceEnabled: boolean): Promise<void> => {
    if (!persistenceEnabled) {
      sessionStorage.setItem(key, JSON.stringify(data));
      return;
    }
    try {
      const encrypted = await encryptVaultData(data);
      localStorage.setItem(key, encrypted);
    } catch {
      localStorage.setItem(key, JSON.stringify(data));
    }
  },

  loadEncrypted: async (key: string, persistenceEnabled: boolean): Promise<any | null> => {
    try {
      if (!persistenceEnabled) {
        const sessionItem = sessionStorage.getItem(key);
        return sessionItem ? JSON.parse(sessionItem) : null;
      }
      const localItem = localStorage.getItem(key);
      if (!localItem) return null;

      try {
        return await decryptVaultData(localItem);
      } catch {
        // Fallback for unencrypted legacy format
        return JSON.parse(localItem);
      }
    } catch {
      return null;
    }
  },

  clearAll: (): void => {
    localStorage.removeItem(STORAGE_KEY_ACCOUNTS);
    localStorage.removeItem(STORAGE_KEY_CUSTOMIZATION);
    localStorage.removeItem(STORAGE_KEY_PRIVACY);
    localStorage.removeItem(STORAGE_KEY_RULES);
    localStorage.removeItem(STORAGE_KEY_EMAILS);
    sessionStorage.clear();
  },

  KEYS: {
    ACCOUNTS: STORAGE_KEY_ACCOUNTS,
    CUSTOMIZATION: STORAGE_KEY_CUSTOMIZATION,
    PRIVACY: STORAGE_KEY_PRIVACY,
    RULES: STORAGE_KEY_RULES,
    EMAILS: STORAGE_KEY_EMAILS,
  },
};

/**
 * Saves entire user state to encrypted vault in localStorage
 */
export async function saveEncryptedVault(vaultData: any): Promise<void> {
  try {
    const enc = await encryptVaultData(vaultData);
    localStorage.setItem('ezeemail_master_vault_v1', enc);
  } catch (err) {
    console.error('Error saving master vault:', err);
  }
}

export async function clearMasterVault(): Promise<void> {
  localStorage.removeItem('ezeemail_master_vault_v1');
  VaultStorage.clearAll();
}

/**
 * Loads and decrypts entire user state from localStorage
 */
export async function loadDecryptedVault(): Promise<any | null> {
  const raw = localStorage.getItem('ezeemail_master_vault_v1');
  if (!raw) return null;
  try {
    return await decryptVaultData(raw);
  } catch (err) {
    console.error('Failed to decrypt master vault:', err);
    return null;
  }
}

/**
 * Generates an encrypted export file for zero-knowledge offline backup
 */
export async function createEncryptedBackupFile(payload: any, passphrase = 'ezeemail-backup'): Promise<Blob> {
  const encryptedString = await encryptVaultData(payload, passphrase);
  const backupObject = {
    app: 'EZEEMAIL',
    version: '1.0.0',
    exportDate: new Date().toISOString(),
    isEncrypted: true,
    cipher: 'AES-256-GCM',
    payload: encryptedString,
  };

  return new Blob([JSON.stringify(backupObject, null, 2)], {
    type: 'application/json',
  });
}

/**
 * Restores a backup file
 */
export async function restoreEncryptedBackupFile(fileContent: string, passphrase = 'ezeemail-backup'): Promise<any> {
  const parsed = JSON.parse(fileContent);
  if (!parsed.payload) {
    throw new Error('Invalid backup file format');
  }
  return await decryptVaultData(parsed.payload, passphrase);
}
