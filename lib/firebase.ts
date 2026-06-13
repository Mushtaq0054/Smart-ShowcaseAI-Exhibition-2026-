import { initializeApp, getApps, getApp } from 'firebase/app'
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  query,
  orderBy,
  increment,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore'
import type { Project, AdminSettings, ApiKeysDocument, ApiKey, Vote, QuestionLog } from './types'

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

const app = getApps().length ? getApp() : initializeApp(firebaseConfig)
export const db = getFirestore(app)

// ─── Projects ────────────────────────────────────────────────────────────────

export async function getAllProjects(): Promise<Project[]> {
  const snap = await getDocs(collection(db, 'projects'))
  const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Project))
  return list.sort((a, b) => {
    const orderA = a.order !== undefined ? a.order : 999999
    const orderB = b.order !== undefined ? b.order : 999999
    if (orderA !== orderB) return orderA - orderB

    const timeA = typeof a.createdAt === 'number' ? a.createdAt : (a.createdAt ? new Date(a.createdAt).getTime() : 0)
    const timeB = typeof b.createdAt === 'number' ? b.createdAt : (b.createdAt ? new Date(b.createdAt).getTime() : 0)
    return timeA - timeB
  })
}

export async function getProjectById(id: string): Promise<Project | null> {
  const snap = await getDoc(doc(db, 'projects', id))
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() } as Project
}

export async function createProject(data: Omit<Project, 'id'>): Promise<string> {
  const all = await getAllProjects()
  const maxOrder = all.reduce((max, p) => (p.order !== undefined && p.order > max ? p.order : max), 0)
  const ref = await addDoc(collection(db, 'projects'), {
    ...data,
    createdAt: Date.now(),
    visitorCount: 0,
    averageRating: 0,
    totalRatings: 0,
    voteCount: 0,
    isFeatured: false,
    order: maxOrder + 1,
  })
  return ref.id
}

export async function updateProject(id: string, data: Partial<Project>): Promise<void> {
  await updateDoc(doc(db, 'projects', id), data as Record<string, unknown>)
}

export async function deleteProject(id: string): Promise<void> {
  await deleteDoc(doc(db, 'projects', id))
}

export async function incrementVisitorCount(projectId: string): Promise<void> {
  await updateDoc(doc(db, 'projects', projectId), {
    visitorCount: increment(1),
  })
}

export async function incrementGlobalVisitorCount(): Promise<void> {
  await setDoc(doc(db, 'settings', 'admin'), {
    websiteVisitorCount: increment(1),
  }, { merge: true })
}

export async function saveRating(projectId: string, stars: number): Promise<void> {
  const snap = await getDoc(doc(db, 'projects', projectId))
  if (!snap.exists()) return
  const data = snap.data() as Project
  const newTotal = (data.totalRatings || 0) + 1
  const newAvg = ((data.averageRating || 0) * (data.totalRatings || 0) + stars) / newTotal
  await updateDoc(doc(db, 'projects', projectId), {
    totalRatings: newTotal,
    averageRating: Math.round(newAvg * 10) / 10,
  })
}

// ─── Admin Settings ──────────────────────────────────────────────────────────

export async function getAdminSettings(): Promise<AdminSettings | null> {
  const snap = await getDoc(doc(db, 'settings', 'admin'))
  if (!snap.exists()) return null
  return snap.data() as AdminSettings
}

export async function updateAdminSettings(data: Partial<AdminSettings>): Promise<void> {
  await setDoc(doc(db, 'settings', 'admin'), data, { merge: true })
}

// ─── API Keys ────────────────────────────────────────────────────────────────

export async function getApiKeysDoc(): Promise<ApiKeysDocument | null> {
  const snap = await getDoc(doc(db, 'settings', 'apiKeys'))
  if (!snap.exists()) return null
  return snap.data() as ApiKeysDocument
}

export async function getApiKeys(): Promise<ApiKey[]> {
  const keysDoc = await getApiKeysDoc()
  return keysDoc?.keys ?? []
}

export async function saveApiKeysDoc(data: ApiKeysDocument): Promise<void> {
  await setDoc(doc(db, 'settings', 'apiKeys'), data)
}

export async function updateKeyStatus(
  keyId: string,
  status: ApiKey['status']
): Promise<void> {
  const keysDoc = await getApiKeysDoc()
  if (!keysDoc) return
  const updated = keysDoc.keys.map((k) =>
    k.id === keyId ? { ...k, status, lastUsed: Date.now(), requestCount: k.requestCount + 1 } : k
  )
  await setDoc(doc(db, 'settings', 'apiKeys'), { ...keysDoc, keys: updated })
}

// ─── Votes ───────────────────────────────────────────────────────────────────

export async function castVote(vote: Omit<Vote, 'id'>): Promise<void> {
  await addDoc(collection(db, 'votes'), vote)
  await updateDoc(doc(db, 'projects', vote.projectId), {
    voteCount: increment(1),
  })
}

export async function hasVotedByIp(ip: string): Promise<boolean> {
  const snap = await getDocs(collection(db, 'votes'))
  return snap.docs.some((d) => (d.data() as Vote).ip === ip)
}

export async function getAllVotes(): Promise<Vote[]> {
  const snap = await getDocs(collection(db, 'votes'))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Vote))
}

export async function resetAllVotes(): Promise<void> {
  const votesSnap = await getDocs(collection(db, 'votes'))
  await Promise.all(votesSnap.docs.map((d) => deleteDoc(d.ref)))
  const projects = await getAllProjects()
  await Promise.all(projects.map((p) => updateDoc(doc(db, 'projects', p.id), { voteCount: 0 })))
}

// ─── Analytics ───────────────────────────────────────────────────────────────

export async function logQuestion(projectId: string, question: string): Promise<void> {
  await addDoc(collection(db, 'analytics', projectId, 'questions'), {
    question,
    timestamp: Date.now(),
  } as QuestionLog)
}

export async function getProjectQuestions(projectId: string): Promise<QuestionLog[]> {
  const snap = await getDocs(collection(db, 'analytics', projectId, 'questions'))
  return snap.docs.map((d) => d.data() as QuestionLog)
}
