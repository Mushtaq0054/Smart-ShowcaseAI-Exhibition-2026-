import { initializeApp } from 'firebase/app'
import { getFirestore, setDoc, doc, collection, getDocs, deleteDoc } from 'firebase/firestore'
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

const userProjects = [
  {
    id: 'roomzy',
    title: 'Roomzy: A Smart Student Accommodation and Hostel Booking Platform',
    shortDescription: 'A web-based platform designed to simplify hostel booking and accommodation search for university students.',
    fullDescription: 'Roomzy is a smart hostel booking and accommodation discovery platform built specifically for students. It addresses the challenges of finding safe, affordable, and convenient living spaces near educational institutions. The platform offers real-time room availability, virtual hostel tours, reviews from verified students, and a secure booking system. By connecting students directly with hostel owners, it eliminates middlemen and provides transparent pricing and amenities verification.',
    teamMembers: [
      { name: 'Muhammad Ali', role: 'Full Stack Developer' },
      { name: 'Ayesha Imran', role: 'UI/UX Designer' }
    ],
    category: 'Computer Science',
    technologies: ['Next.js', 'React', 'Firebase Firestore', 'Tailwind CSS', 'Node.js'],
    problemStatement: 'Students moving to new cities for higher education face significant challenges in finding safe, verified, and budget-friendly hostel rooms, often falling prey to high broker fees, misleading photos, and unverified amenities.',
    solution: 'A centralized platform providing verified room listings, transparent pricing, direct communication with landlords, and user reviews, enabling students to find and book rooms in just a few clicks.',
    features: 'Real-time availability, interactive map search, verified hostel ratings, digital booking & payment receipt, landlord dashboard.',
    futurePlans: 'Integrate artificial intelligence for rent price predictions and matching algorithms for prospective roommates.',
    demoLink: '',
    imageUrl: '',
    createdAt: Date.now(),
    visitorCount: 0,
    averageRating: 0,
    totalRatings: 0,
    voteCount: 0,
    isFeatured: false,
    order: 4
  },
  {
    id: 'academic-monitoring',
    title: 'Agentic AI-Driven Academic Monitoring and Reporting System',
    shortDescription: 'An automated agentic system that monitors student academic progress, attendance, and performance, sending real-time reports to educators and parents.',
    fullDescription: 'This agentic AI system continuously monitors students\' academic activities, exam results, and class attendance. Powered by intelligent agents, it analyzes performance trends to identify students at risk of falling behind. It automatically generates personalized progress reports and emails them to parents and teachers, suggesting custom study plans and remedial actions. This ensures timely intervention and helps improve overall learning outcomes.',
    teamMembers: [
      { name: 'Zainab Fatima', role: 'AI Specialist' },
      { name: 'Bilal Ahmed', role: 'Backend Developer' }
    ],
    category: 'Computer Science',
    technologies: ['Python', 'LangChain', 'OpenAI API', 'Firebase', 'React', 'Express'],
    problemStatement: 'Educators and parents often lack real-time visibility into students\' academic struggles, leading to delayed interventions that fail to prevent students from failing or dropping out.',
    solution: 'Autonomous AI agents that track student performance indicators daily, predict academic risk levels, and automatically coordinate personalized feedback and warnings to all stakeholders.',
    features: 'AI performance prediction, automated progress reports, agentic study recommendation engine, email notifications for parents, interactive teacher dashboard.',
    futurePlans: 'Extend support for automated text messages (SMS) to parents without internet access and support local regional languages.',
    demoLink: '',
    imageUrl: '',
    createdAt: Date.now(),
    visitorCount: 0,
    averageRating: 0,
    totalRatings: 0,
    voteCount: 0,
    isFeatured: false,
    order: 1
  },
  {
    id: 'study-mentor',
    title: 'Agentic AI Personal Study Mentor: An Intelligent Multi-Agent Learning Platform for Police Recruitment Examination Preparation',
    shortDescription: 'An advanced multi-agent AI system designed to mentor and prepare candidates for police recruitment tests using personalized test generation and chatbot assistance.',
    fullDescription: 'This platform utilizes a multi-agent AI framework to serve as a comprehensive study mentor for candidates preparing for police recruitment exams. Different specialized agents handle curriculum planning, Mock Test generation based on official syllabi, and interactive tutoring. The system tracks the candidate\'s strong and weak areas, dynamically adjusting the level of difficulty and subjects of mock tests, while the conversational agent provides Roman Urdu/English tutoring support.',
    teamMembers: [
      { name: 'Hafiz Mushtaq Ahmad Madni', role: 'AI Engineer / Lead' },
      { name: 'Hamza Rasheed', role: 'Full Stack Engineer' }
    ],
    category: 'Computer Science',
    technologies: ['React', 'Firebase', 'Python', 'Gemini API', 'FastAPI', 'Tailwind CSS'],
    problemStatement: 'Candidates for police recruitment exams often lack access to quality study material, personalized guidance, and regular assessment tools, especially in Urdu or local formats.',
    solution: 'A multi-agent AI platform that creates custom mock exams, provides step-by-step guidance in Roman Urdu and English, and dynamically adjusts to the user\'s progress.',
    features: 'Multilingual AI tutoring (Urdu/English/Roman Urdu), dynamic mock test generator, multi-agent evaluation feedback, progress tracking analytics, interactive question bank.',
    futurePlans: 'Add audio-based tutoring sessions for voice interactions and support more competitive public service commission exams.',
    demoLink: '',
    imageUrl: '',
    createdAt: Date.now(),
    visitorCount: 0,
    averageRating: 0,
    totalRatings: 0,
    voteCount: 0,
    isFeatured: true,
    order: 0
  },
  {
    id: 'library-management',
    title: 'Integrated Library and Resource Management System (ILMS)',
    shortDescription: 'A modern, automated platform to manage library catalogs, book issues, returns, and digital academic resources.',
    fullDescription: 'ILMS is a comprehensive solution designed to modernize school and university libraries. It integrates physical book tracking using barcode scanning with a digital library system hosting academic research papers and textbooks. The platform allows students to check book availability, reserve titles, access e-books, and receive automated reminders for due dates, while giving administrators powerful reports on book utilization and membership logs.',
    teamMembers: [
      { name: 'Asma Khalid', role: 'Database Administrator' },
      { name: 'Usman Tariq', role: 'Frontend Developer' }
    ],
    category: 'Computer Science',
    technologies: ['Next.js', 'Tailwind CSS', 'Node.js', 'Express', 'Firebase Firestore'],
    problemStatement: 'Traditional library management is slow, manual, and prone to losing track of books, while students struggle to search across both physical library shelves and digital repository resources.',
    solution: 'A unified digital system combining physical inventory tracking with digital resource availability, accessible to students on mobile and web.',
    features: 'Barcode scanning support, digital resource PDF viewer, automated book reservation, fine payment dashboard, analytics for librarians.',
    futurePlans: 'Implement RFID tag scanning and automated book return drops.',
    demoLink: '',
    imageUrl: '',
    createdAt: Date.now(),
    visitorCount: 0,
    averageRating: 0,
    totalRatings: 0,
    voteCount: 0,
    isFeatured: false,
    order: 2
  },
  {
    id: 'mediguide-ai',
    title: 'MediGuide AI: Intelligent Medicine Management, Reminder, and Healthcare Assistance System',
    shortDescription: 'A smart digital assistant that helps users manage their prescriptions, get timely medicine reminders, and consult an AI bot for basic health advice.',
    fullDescription: 'MediGuide AI helps patients adhere to their medication schedules and coordinates prescription tracking. Users can upload their prescription images, and the system automatically extracts dosage instructions to set up calendar notifications. The platform also includes a conversational AI assistant that offers patient education, basic dietary guidelines, and answers questions about general symptoms, ensuring patient safety and peace of mind.',
    teamMembers: [
      { name: 'Sana Malik', role: 'Mobile/Web Developer' },
      { name: 'Faisal Mehmood', role: 'AI Specialist' }
    ],
    category: 'Computer Science',
    technologies: ['React', 'Firebase', 'Gemini API', 'Node.js', 'Tailwind CSS', 'Google Cloud Vision'],
    problemStatement: 'Forgetfulness in taking prescribed medicines leads to poor health outcomes, especially for elderly patients who have complex prescriptions with multiple dosages and times.',
    solution: 'An AI system that scans prescriptions, sets automatic daily reminders with push alerts, and provides a medical query AI assistant.',
    features: 'OCR prescription scanning, daily dosage alarm reminders, symptom checker AI chat, medical history log, family member notification alerts.',
    futurePlans: 'Integrate directly with local online pharmacies for easy one-click refills and medicine delivery.',
    demoLink: '',
    imageUrl: '',
    createdAt: Date.now(),
    visitorCount: 0,
    averageRating: 0,
    totalRatings: 0,
    voteCount: 0,
    isFeatured: false,
    order: 3
  }
]

async function reseed() {
  console.log('🌱 Starting reseeding of user projects...')

  // 1. Fetch and delete existing projects
  const querySnapshot = await getDocs(collection(db, 'projects'))
  console.log(`Deleting ${querySnapshot.size} existing projects...`)
  for (const docSnap of querySnapshot.docs) {
    await deleteDoc(doc(db, 'projects', docSnap.id))
  }
  console.log('✅ Existing projects cleared.')

  // 2. Add the 5 correct user projects
  for (const proj of userProjects) {
    await setDoc(doc(db, 'projects', proj.id), proj)
    console.log(`✅ Seeded project: ${proj.title}`)
  }

  console.log('\n🎉 Reseed complete! Your 5 projects have been successfully restored.')
  process.exit(0)
}

reseed().catch((err) => {
  console.error('❌ Reseed failed:', err)
  process.exit(1)
})
