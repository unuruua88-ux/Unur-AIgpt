import type { Conversation } from '@/app/page'

// Яриа болон мессежийн id нь үүссэн цаг (Date.now()) тул сүүлийн идэвхийг түүнээс авна
function lastActivity(conv: Conversation): number {
  const lastMessage = conv.messages[conv.messages.length - 1]
  return Number(lastMessage?.id ?? conv.id) || 0
}

export function sortByActivity(conversations: Conversation[]): Conversation[] {
  return [...conversations].sort((a, b) => lastActivity(b) - lastActivity(a))
}

export interface ConversationGroup {
  label: string
  conversations: Conversation[]
}

// Хэрэглэгчийн цагийн бүсээр, хуанлийн өдрөөр бүлэглэнэ. Хоосон бүлгийг буцаахгүй
export function groupByDate(conversations: Conversation[], now = new Date()): ConversationGroup[] {
  const daysAgo = (days: number) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - days).getTime()

  const groups = [
    { label: 'Өнөөдөр', from: daysAgo(0) },
    { label: 'Өчигдөр', from: daysAgo(1) },
    { label: 'Сүүлийн 7 хоног', from: daysAgo(7) },
    { label: 'Сүүлийн 30 хоног', from: daysAgo(30) },
    { label: 'Өмнөх', from: -Infinity },
  ].map(group => ({ ...group, conversations: [] as Conversation[] }))

  for (const conv of sortByActivity(conversations)) {
    groups.find(group => lastActivity(conv) >= group.from)?.conversations.push(conv)
  }
  return groups.filter(group => group.conversations.length > 0)
}
