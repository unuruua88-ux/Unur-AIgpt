'use client'

import { useState, useRef, useEffect } from 'react'
import Sidebar from '@/components/Sidebar'
import ChatInterface from '@/components/ChatInterface'
import { streamReply } from '@/lib/chat'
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
  const [currentId, setCurrentId] = useState<string | null>(null)
  // Яриа бүрийн ирж байгаа хариу. Яриа солиход холилдохгүйн тулд id-аар нь тусад нь хадгална
  const [pendingReplies, setPendingReplies] = useState<Record<string, Message>>({})
  const currentConversation = conversations.find(c => c.id === currentId) ?? null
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
    setCurrentId(newConv.id)
    setConversations(prev => [newConv, ...prev])
  }

  const addMessage = (id: string, message: Message) => {
    setConversations(prev =>
      prev.map(c => {
        if (c.id !== id) return c
        const messages = [...c.messages, message]
        return { ...c, messages, title: messages[0].content.slice(0, 50) || 'New Chat' }
      })
    )
  }

  // Сүүлийн асуултад хариу авах (messages нь хэрэглэгчийн мессежээр төгсөнө)
  const requestReply = async (id: string, messages: Message[]) => {
    const setPending = (reply: Message) =>
      setPendingReplies(prev => ({ ...prev, [id]: reply }))

    setPending({ id: 'pending', role: 'assistant', content: '' })
    let reply: Message
    try {
      reply = await streamReply(messages, setPending)
    } catch (error) {
      console.error('Error:', error)
      reply = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.'
      }
    }
    addMessage(id, reply)
    setPendingReplies(({ [id]: _finished, ...rest }) => rest)
  }

  const sendMessage = (conversation: Conversation, content: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content
    }
    // Хариу ирэхээс өмнө refresh хийсэн ч асуулт үлдэхийн тулд шууд хадгална
    addMessage(conversation.id, userMessage)
    requestReply(conversation.id, [...conversation.messages, userMessage])
  }

  const deleteConversation = (id: string) => {
    setConversations(prev => prev.filter(c => c.id !== id))
  }

  // Нээгдэхэд хадгалсан түүхийг сэргээх
  useEffect(() => {
    const saved = loadConversations()
    let savedId: string | null = null
    try {
      savedId = sessionStorage.getItem(CURRENT_KEY)
    } catch {}

    setConversations(saved)
    // Refresh хийхэд нээлттэй байсан яриа, шинэ tab-д хамгийн сүүлийн яриа нээгдэнэ
    const current = savedId ? saved.find(c => c.id === savedId) : saved[0]
    if (current) {
      setCurrentId(current.id)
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
  }, [currentConversation?.id, loaded])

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
          setCurrentId(id)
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
            pendingReply={pendingReplies[currentConversation.id]}
            onSend={(content) => sendMessage(currentConversation, content)}
            onRequestReply={() => requestReply(currentConversation.id, currentConversation.messages)}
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

