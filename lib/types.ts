export interface TeamMember {
  name: string
  role: string
}

export interface Project {
  id: string
  title: string
  shortDescription: string
  fullDescription: string
  teamMembers: TeamMember[]
  category: string
  technologies: string[]
  problemStatement: string
  solution: string
  features: string
  futurePlans: string
  demoLink: string
  imageUrl: string
  createdAt: number
  visitorCount: number
  averageRating: number
  totalRatings: number
  voteCount: number
  isFeatured: boolean
  order?: number
  hidden?: boolean
  supervisor?: string
}

export interface ApiKey {
  id: string
  encryptedKey: string
  label: string
  status: 'active' | 'exhausted' | 'error' | 'standby'
  addedAt: number
  lastUsed: number
  requestCount: number
}

export interface ApiKeysDocument {
  keys: ApiKey[]
  currentIndex: number
}

export interface CategoryItem {
  id: string
  label: string
  labelUr: string
  emoji: string
  hidden?: boolean
}

export interface AdminSettings {
  passwordHash: string
  eventName: string
  eventTagline: string
  welcomeMessage: string
  votingStartTime: number | null
  votingEndTime: number | null
  votingManualOverride: 'open' | 'closed' | null
  featuredProjectId: string | null
  language: 'en' | 'ur'
  organizerName?: string
  categories?: CategoryItem[]
  websiteVisitorCount?: number
  hiddenCategoriesMessageEn?: string
  hiddenCategoriesMessageUr?: string
  hiddenCategoriesMessageRoman?: string
}

export interface Vote {
  id: string
  projectId: string
  ip: string
  deviceHash: string
  timestamp: number
}

export interface ChatMessage {
  role: 'user' | 'model'
  content: string
  timestamp: number
}

export interface AnalyticsVisit {
  count: number
}

export interface QuestionLog {
  question: string
  timestamp: number
}

export interface VotingStatus {
  isOpen: boolean
  hasEnded: boolean
  startTime: number | null
  endTime: number | null
  manualOverride: 'open' | 'closed' | null
}

export type Language = 'en' | 'ur' | 'roman'

export interface TranslationKey {
  searchPlaceholder: string
  allCategories: string
  featuredBadge: string
  chatButton: string
  voteButton: string
  votingCountdown: string
  votingClosed: string
  votingTitle: string
  voteSubmitted: string
  alreadyVoted: string
  visitors: string
  rating: string
  votes: string
  noResults: string
  homeButton: string
  inputPlaceholder: string
  voiceButton: string
  sendButton: string
  thinking: string
  suggestedTitle: string
  loading: string
  error: string
  retry: string
  rateProject: string
  darkMode: string
  lightMode: string
  comingSoon: string
  featured: string
  submitVote: string
  selectProject: string
  votingOpen: string
  votingResults: string
  thankYouVote: string
  teamMembers: string
  supervisor: string
}
