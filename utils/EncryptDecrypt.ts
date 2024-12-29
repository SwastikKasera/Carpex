import crypto from 'crypto';

const ENCRYPTION_KEY: Buffer = Buffer.from(`${process.env.ENCRYPTION_KEY || ''}`, 'utf-8'); // Convert the key to a Buffer
const ALGORITHM: string = 'aes-192-cbc'; // AES-192 requires a 24-byte key
const IV_LENGTH: number = 16; // AES requires a 16-byte IV

if (ENCRYPTION_KEY.length !== 24) {
  throw new Error('Encryption key must be exactly 24 characters long');
}

/**
 * Encrypts a given text.
 * @param text - The plain text to encrypt.
 * @returns Encrypted string in hex format.
 */
export function encryptGmailToken(text: string): string {
  const iv: Buffer = crypto.randomBytes(IV_LENGTH); // Generate random IV
  const cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY, iv);

  let encrypted: string = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');

  // Combine IV with encrypted text for decryption
  return `${iv.toString('hex')}:${encrypted}`;
}

/**
 * Decrypts a given encrypted string.
 * @param encryptedText - The encrypted text in hex format.
 * @returns Decrypted plain text.
 */
export function decryptGmailToken(encryptedText: string): string {
  const parts: string[] = encryptedText.split(':');
  if (parts.length !== 2) {
    throw new Error('Invalid encrypted text format. Expected IV and encrypted text separated by a colon.');
  }

  const [ivHex, encrypted]: [string, string] = parts as [string, string];
  const iv: Buffer = Buffer.from(ivHex, 'hex');

  const decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY, iv);

  let decrypted: string = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}
