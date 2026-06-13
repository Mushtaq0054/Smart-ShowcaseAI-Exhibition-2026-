import CryptoJS from 'crypto-js'

function getSecret(): string {
  const secret = process.env.ENCRYPTION_SECRET
  if (!secret) throw new Error('ENCRYPTION_SECRET is not set in environment variables')
  return secret
}

export function encrypt(text: string): string {
  return CryptoJS.AES.encrypt(text, getSecret()).toString()
}

export function decrypt(ciphertext: string): string {
  const bytes = CryptoJS.AES.decrypt(ciphertext, getSecret())
  return bytes.toString(CryptoJS.enc.Utf8)
}
