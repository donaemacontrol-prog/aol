function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

function safeUrl(value: string) {
  const url = value.trim()
  if (/^(https?:\/\/|\/|mailto:)/i.test(url)) return url
  return '#'
}

function inline(value: string) {
  return value
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, text, url) => {
      const href = safeUrl(url)
      const external = /^https?:/i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : ''
      return `<a href="${href}"${external}>${text}</a>`
    })
}

export function renderMarkdown(markdown: string) {
  const lines = escapeHtml(markdown || '').replace(/\r\n/g, '\n').split('\n')
  const output: string[] = []
  let paragraph: string[] = []
  let list: string[] = []

  const flushParagraph = () => {
    if (paragraph.length) {
      output.push(`<p>${inline(paragraph.join(' '))}</p>`)
      paragraph = []
    }
  }
  const flushList = () => {
    if (list.length) {
      output.push(`<ul>${list.map((item) => `<li>${inline(item)}</li>`).join('')}</ul>`)
      list = []
    }
  }

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) { flushParagraph(); flushList(); continue }
    if (trimmed.startsWith('- ')) { flushParagraph(); list.push(trimmed.slice(2)); continue }
    flushList()
    if (trimmed.startsWith('### ')) { flushParagraph(); output.push(`<h3>${inline(trimmed.slice(4))}</h3>`); continue }
    if (trimmed.startsWith('## ')) { flushParagraph(); output.push(`<h2>${inline(trimmed.slice(3))}</h2>`); continue }
    if (trimmed.startsWith('# ')) { flushParagraph(); output.push(`<h1>${inline(trimmed.slice(2))}</h1>`); continue }
    paragraph.push(trimmed)
  }
  flushParagraph(); flushList()
  return output.join('')
}
