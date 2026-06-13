import { initializeApp } from 'firebase/app'
import { getFirestore, setDoc, doc, collection, addDoc, getDocs, deleteDoc } from 'firebase/firestore'
import * as dotenv from 'dotenv'
import { resolve } from 'path'

dotenv.config({ path: resolve(__dirname, '../.env.local') })

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

const adminSettings = {
  passwordHash: '$2a$10$placeholder.hash.will.be.set.by.setup.admin.script',
  eventName: 'Tech Exhibition 2026',
  eventTagline: 'Where Innovation Meets Opportunity',
  welcomeMessage: 'Welcome to our Student Project Exhibition! Explore amazing projects built by our talented students.',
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
  ]
}

async function seed() {
  console.log('🌱 Starting seed...')

  // Seed admin settings
  await setDoc(doc(db, 'settings', 'admin'), adminSettings)
  console.log('✅ Admin settings created')

  // Seed API keys document (empty)
  await setDoc(doc(db, 'settings', 'apiKeys'), { keys: [], currentIndex: 0 })
  console.log('✅ API keys document created')

  console.log('\n🎉 Seed complete! Your database is ready.')
  console.log('\nNext steps:')
  console.log('1. Run: npm run setup-admin')
  console.log('2. Run: npm run dev')
  console.log('3. Go to /dev-tools-9x to add Gemini API keys')
  process.exit(0)
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err)
  process.exit(1)
})
