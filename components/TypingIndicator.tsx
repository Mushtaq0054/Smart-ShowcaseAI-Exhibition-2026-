'use client'

interface Props {
  isUrdu: boolean
  text: string
}

export default function TypingIndicator({ isUrdu, text }: Props) {
  return (
    <div className={`flex items-start gap-2 mb-3 ${isUrdu ? 'flex-row-reverse' : ''}`}>
      <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-sm shadow-sm">
        🤖
      </div>
      <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm">
        <div className="flex items-center gap-1">
          <div className="typing-dot w-2.5 h-2.5 rounded-full bg-blue-400" />
          <div className="typing-dot w-2.5 h-2.5 rounded-full bg-blue-400" />
          <div className="typing-dot w-2.5 h-2.5 rounded-full bg-blue-400" />
          <span className={`text-xs text-slate-400 ml-2 ${isUrdu ? 'font-urdu' : ''}`}>{text}</span>
        </div>
      </div>
    </div>
  )
}
