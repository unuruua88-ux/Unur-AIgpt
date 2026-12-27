'use client'

import { useState } from 'react'
import { Conversation } from '@/app/page'
import { groupByDate } from '@/lib/conversations'
import DeleteDialog from './DeleteDialog'

interface SidebarProps {
  conversations: Conversation[]
  currentConversation: Conversation | null
  onNewChat: () => void
  onSelectConversation: (id: string) => void
  onDeleteConversation: (id: string) => void
  mobileOpen: boolean
  desktopOpen: boolean
  onToggle: () => void
}

export default function Sidebar({
  conversations,
  currentConversation: _currentConversation,
  onNewChat,
  onSelectConversation,
  onDeleteConversation,
  mobileOpen,
  desktopOpen,
  onToggle
}: SidebarProps) {
  const [deleting, setDeleting] = useState<Conversation | null>(null)

  return (
    <>
      {/* Утсан дээр чатын дээгүүр гарах үед гадна талд нь дарж хаана */}
      {mobileOpen && (
        <div className="fixed inset-0 z-20 bg-black/50 md:hidden" onClick={onToggle} />
      )}
      <div className={`w-64 shrink-0 bg-[#202123] flex-col h-full pt-14 fixed inset-y-0 left-0 z-30 md:static ${mobileOpen ? 'flex' : 'hidden'} ${desktopOpen ? 'md:flex' : 'md:hidden'}`}>
        <button
          onClick={onNewChat}
          className="m-3 p-3 border border-gray-600 rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M.5 1.163A1 1 0 0 1 1.97.28l12.868 6.837a1 1 0 0 1 0 1.766L1.969 15.72A1 1 0 0 1 .5 14.836V10.33a1 1 0 0 1 .816-.983L8.5 8 1.316 6.653A1 1 0 0 1 .5 5.67V1.163Z" fill="currentColor"/>
          </svg>
          <span>New chat</span>
        </button>
        
        <div className="flex-1 overflow-y-auto px-2">
          {groupByDate(conversations).map(group => (
            <div key={group.label} className="mb-3">
              <div className="text-xs text-gray-500 px-3 py-2">{group.label}</div>
              {group.conversations.map(conv => (
                <div
                  key={conv.id}
                  className="group relative px-3 py-2 rounded-lg mb-1 cursor-pointer hover:bg-[#343541] transition-colors"
                  onClick={() => onSelectConversation(conv.id)}
                >
                  <div className="flex items-center gap-3">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M1 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V4Zm2 1v6h10V5H3Zm2 1h6v1H5V6Zm0 2h4v1H5V8Z" fill="currentColor"/>
                    </svg>
                    <span className="flex-1 truncate text-sm">
                      {conv.title}
                    </span>
                    <button
                      aria-label="Delete chat"
                      onClick={(e) => {
                        e.stopPropagation()
                        setDeleting(conv)
                      }}
                      // Хулганатай үед зөвхөн hover дээр, мэдрэгчтэй дэлгэцэнд үргэлж харагдана
                      className="p-2 -my-2 -mr-2 text-gray-400 hover:text-white [@media(hover:hover)]:hidden group-hover:!block"
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M6.5 1h3a2 2 0 0 1 2 2v1h3a.5.5 0 0 1 0 1h-1v9a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2V5h-1a.5.5 0 0 1 0-1h3V3a2 2 0 0 1 2-2ZM4 5v9a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V5H4Zm3-3v1h2V2a1 1 0 0 0-1-1h-1a1 1 0 0 0-1 1Zm1 3a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0v-6A.5.5 0 0 1 8 5Zm3 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0v-6A.5.5 0 0 1 11 5Z" fill="currentColor"/>
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="p-3 border-t border-gray-700">
          <button className="w-full p-3 rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2 text-sm">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 1a1 1 0 0 1 1 1v4h4a1 1 0 1 1 0 2H9v4a1 1 0 1 1-2 0V8H3a1 1 0 0 1 0-2h4V2a1 1 0 0 1 1-1Z" fill="currentColor"/>
            </svg>
            <span>Upgrade to Plus</span>
          </button>
        </div>
      </div>
      <button
        onClick={onToggle}
        aria-label="Toggle sidebar"
        className="absolute top-2 left-3 z-40 p-2 rounded-lg hover:bg-gray-800 transition-colors"
      >
        <svg width="20" height="20" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M2 2h12M2 8h12M2 14h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      </button>
      {deleting && (
        <DeleteDialog
          title={deleting.title}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            onDeleteConversation(deleting.id)
            setDeleting(null)
          }}
        />
      )}
    </>
  )
}

