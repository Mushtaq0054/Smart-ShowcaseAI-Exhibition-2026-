/**
 * One-time script to hash the admin password and save to Firebase.
 * Run: npm run setup-admin
 *
 * Steps:
 * 1. Fill in your .env.local file with Firebase credentials
 * 2. Run this script: npm run setup-admin
 * 3. Enter the password you want when prompted
 */

import * as bcrypt from 'bcryptjs'
import * as readline from 'readline'
import { initializeApp } from 'firebase/app'
import { getFirestore, doc, setDoc } from 'firebase/firestore'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })

  const password = await new Promise<string>((resolve) => {
    rl.question('Enter admin password: ', (ans) => {
      rl.close()
      resolve(ans.trim())
    })
  })

  if (!password || password.length < 6) {
    console.error('❌ Password must be at least 6 characters.')
    process.exit(1)
  }

  const hash = await bcrypt.hash(password, 12)

  const app = initializeApp(firebaseConfig)
  const db = getFirestore(app)

  await setDoc(
    doc(db, 'settings', 'admin'),
    {
      passwordHash: hash,
      eventName: 'Project Exhibition 2026',
      eventTagline: 'Discover Amazing Student Projects',
      welcomeMessage: 'Welcome to our Annual Project Exhibition!',
      votingStartTime: null,
      votingEndTime: null,
      votingManualOverride: 'open',
      featuredProjectId: null,
      language: 'en',
      organizerName: 'Hafiz Mushtaq Ahmad Madni (AI Engineer)',
      categories: [
        { id: 'Computer Science', label: 'Computer Science', labelUr: 'کمپیوٹر سائنس', emoji: '🖥️' },
        { id: 'Software Engineering', label: 'Software Engineering', labelUr: 'سافٹ ویئر انجینئرنگ', emoji: '💻' },
        { id: 'Artificial Intelligence', label: 'Artificial Intelligence', labelUr: 'آرٹیفیشل انٹیلیجنس', emoji: '🤖' },
      ],
    },
    { merge: true }
  )

  console.log('✅ Admin password set successfully!')
  console.log(`   Password hash: ${hash.substring(0, 20)}...`)
  console.log('   You can now login at /dev-tools-9x')
  process.exit(0)
}

main().catch((err) => {
  console.error('❌ Error:', err.message)
  process.exit(1)
})

