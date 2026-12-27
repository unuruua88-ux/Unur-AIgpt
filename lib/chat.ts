import type { Message } from '@/app/page'

// Асуултыг илгээж, хариуг хэсэг ирэх бүрд onChunk-аар дамжуулаад бүтнээр нь буцаана
export async function streamReply(
  messages: Message[],
  onChunk: (reply: Message) => void
): Promise<Message> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: messages.map(m => ({ role: m.role, content: m.content }))
    }),
  })

  // Серверийн алдааг (жишээ нь буруу API key) хоосон хариу болгохгүй
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`)
  }
  if (!response.body) {
    throw new Error('No response body')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let reply: Message = {
    id: (Date.now() + 1).toString(),
    role: 'assistant',
    content: ''
  }

  // Дутуу ирсэн мөрийг дараагийн хэсэгтэй нийлүүлэх buffer
  let buffer = ''
  while (true) {
    const { value, done } = await reader.read()
    if (done) return reply

    // stream: true - кирилл үсэг хоёр хэсэгт хуваагдвал эвдрэхээс сэргийлнэ
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() || ''

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue
      const data = line.slice(6)
      if (data === '[DONE]') return reply
      try {
        const parsed = JSON.parse(data)
        const content = parsed.choices?.[0]?.delta?.content
        if (content) {
          reply = { ...reply, content: reply.content + content }
          onChunk(reply)
        }
        // Token usage мэдээллийг авах
        if (parsed.tokenUsage) {
          reply = { ...reply, tokenUsage: parsed.tokenUsage }
        }
      } catch {
        // Ignore parse errors
      }
    }
  }
}
