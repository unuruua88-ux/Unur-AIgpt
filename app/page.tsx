'use client'

import { useState, useRef, useEffect } from 'react'
import Sidebar from '@/components/Sidebar'
import ChatInterface from '@/components/ChatInterface'
import { sortByActivity } from '@/lib/conversations'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  tokenUsage?: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
}

export interface Conversation {
  id: string
  title: string
  messages: Message[]
}

const STORAGE_KEY = 'unur-aigpt:conversations'
const CURRENT_KEY = 'unur-aigpt:current'

// Хадгалсан яриануудыг унших (эвдэрсэн эсвэл хаалттай storage бол хоосон жагсаалт)
function loadConversations(): Conversation[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(saved)
      ? sortByActivity(saved.filter(c => c && typeof c.id === 'string' && Array.isArray(c.messages)))
      : []
  } catch {
    return []
  }
}

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null)
  // Утсан дээр sidebar хаалттай, компьютер дээр нээлттэй эхэлнэ
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true)
  // Түүхийг уншиж дуустал хоосон жагсаалтаар дарж бичихээс сэргийлнэ
  const [loaded, setLoaded] = useState(false)

  const toggleSidebar = () => {
    // Tailwind-ийн md хэмжээтэй ижил
    if (window.matchMedia('(min-width: 768px)').matches) {
      setDesktopSidebarOpen(open => !open)
    } else {
      setMobileSidebarOpen(open => !open)
    }
  }

  const createNewConversation = () => {
    const newConv: Conversation = {
      id: Date.now().toString(),
      title: 'New Chat',
      messages: []
    }
    setCurrentConversation(newConv)
    setConversations(prev => [newConv, ...prev])
  }

  const selectConversation = (id: string) => {
    const conv = conversations.find(c => c.id === id)
    if (conv) {
      setCurrentConversation(conv)
    }
  }

  const updateConversation = (messages: Message[]) => {
    if (!currentConversation) return
    
    const updated: Conversation = {
      ...currentConversation,
      messages,
      title: messages.length > 0 && messages[0].content 
        ? messages[0].content.slice(0, 50) 
        : 'New Chat'
    }
    
    setCurrentConversation(updated)
    setConversations(prev => 
      prev.map(c => c.id === updated.id ? updated : c)
    )
  }

  const deleteConversation = (id: string) => {
    setConversations(prev => prev.filter(c => c.id !== id))
    if (currentConversation?.id === id) {
      setCurrentConversation(null)
    }
  }

  // Нээгдэхэд хадгалсан түүхийг сэргээх
  useEffect(() => {
    const saved = loadConversations()
    let currentId: string | null = null
    try {
      currentId = sessionStorage.getItem(CURRENT_KEY)
    } catch {}

    setConversations(saved)
    // Refresh хийхэд нээлттэй байсан яриа, шинэ tab-д хамгийн сүүлийн яриа нээгдэнэ
    const current = currentId ? saved.find(c => c.id === currentId) : saved[0]
    if (current) {
      setCurrentConversation(current)
    } else {
      createNewConversation()
    }
    setLoaded(true)
  }, [])

  // Өөрчлөлт бүрийг хадгалах (хоосон яриаг хадгалахгүй)
  useEffect(() => {
    if (!loaded) return
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(conversations.filter(c => c.messages.length > 0))
      )
    } catch (error) {
      console.error('Could not save conversations:', error)
    }
  }, [conversations, loaded])

  useEffect(() => {
    if (!loaded) return
    try {
      sessionStorage.setItem(CURRENT_KEY, currentConversation?.id ?? '')
    } catch {}
  }, [currentConversation, loaded])

  // Өөр tab-д хийсэн өөрчлөлтийг авах, эс бөгөөс энэ tab түүнийг дарж бичнэ
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return
      setConversations(prev => [
        ...prev.filter(c => c.messages.length === 0),
        ...loadConversations()
      ])
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  return (
    <div className="flex h-dvh bg-[#343541] text-white">
      <Sidebar
        conversations={conversations}
        currentConversation={currentConversation}
        onNewChat={() => {
          createNewConversation()
          setMobileSidebarOpen(false)
        }}
        onSelectConversation={(id) => {
          selectConversation(id)
          setMobileSidebarOpen(false)
        }}
        onDeleteConversation={deleteConversation}
        mobileOpen={mobileSidebarOpen}
        desktopOpen={desktopSidebarOpen}
        onToggle={toggleSidebar}
      />
      {/* pt-14: цэсний товчинд зориулсан зай */}
      <div className={`flex-1 min-w-0 flex flex-col pt-14 ${desktopSidebarOpen ? 'md:pt-0' : ''}`}>
        {currentConversation ? (
          <ChatInterface
            conversation={currentConversation}
            onUpdate={updateConversation}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-4xl font-bold mb-4">Unur-AIgpt</h1>
              <p className="text-gray-400">Start a new conversation</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

