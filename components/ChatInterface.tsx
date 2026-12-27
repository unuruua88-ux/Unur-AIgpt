'use client'

import { useRef, useEffect } from 'react'
import { Conversation, Message } from '@/app/page'
import MessageBubble from './MessageBubble'
import InputArea from './InputArea'

interface ChatInterfaceProps {
  conversation: Conversation
  // Ирж байгаа хариу. Хүлээж байгаа хариу байхгүй бол undefined
  pendingReply?: Message
  onSend: (content: string) => void
  onRequestReply: () => void
}

export default function ChatInterface({
  conversation,
  pendingReply,
  onSend,
  onRequestReply
}: ChatInterfaceProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const isLoading = pendingReply !== undefined
  const messages = pendingReply?.content
    ? [...conversation.messages, pendingReply]
    : conversation.messages

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [conversation.messages, pendingReply])

  const handleSendMessage = (content: string) => {
    if (!content.trim() || isLoading) return
    onSend(content.trim())
  }

  // Хариу ирэхээс өмнө хуудас хаагдсан бол асуулт хариугүй үлдсэн байна
  const isUnanswered = !isLoading && messages[messages.length - 1]?.role === 'user'

  return (
    <div className="flex-1 flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center max-w-2xl">
              <h1 className="text-4xl font-bold mb-4">Unur-AIgpt</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
                <div className="p-4 border border-gray-700 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer">
                  <div className="font-semibold mb-2">💡 Examples</div>
                  <div className="text-sm text-gray-400">
                    "Explain quantum computing in simple terms"
                  </div>
                </div>
                <div className="p-4 border border-gray-700 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer">
                  <div className="font-semibold mb-2">🎯 Capabilities</div>
                  <div className="text-sm text-gray-400">
                    Remembers what user said earlier in the conversation
                  </div>
                </div>
                <div className="p-4 border border-gray-700 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer">
                  <div className="font-semibold mb-2">⚡ Limitations</div>
                  <div className="text-sm text-gray-400">
                    May occasionally generate incorrect information
                  </div>
                </div>
                <div className="p-4 border border-gray-700 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer">
                  <div className="font-semibold mb-2">🔧 Updates</div>
                  <div className="text-sm text-gray-400">
                    Trained on data up to April 2024
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto mt-8">
            {messages.map((message, index) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {isLoading && (
              <div className="flex items-start gap-4 p-4">
                <div className="w-8 h-8 rounded-full bg-[#19c37d] flex items-center justify-center flex-shrink-0">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0ZM1.5 8a6.5 6.5 0 1 1 13 0 6.5 6.5 0 0 1-13 0Z" fill="white"/>
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="flex gap-1 pt-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            )}
            {isUnanswered && (
              <div className="p-4 pl-16">
                <button
                  onClick={onRequestReply}
                  className="rounded-lg border border-gray-600 px-4 py-2 text-sm hover:bg-gray-800 transition-colors"
                >
                  Хариу авах
                </button>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>
      <InputArea onSend={handleSendMessage} isLoading={isLoading} />
    </div>
  )
}

