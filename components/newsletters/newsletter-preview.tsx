'use client'

interface NewsletterPreviewProps {
  html: string
}

export function NewsletterPreview({ html }: NewsletterPreviewProps) {
  return (
    <iframe
      srcDoc={html}
      className="w-full h-96 border rounded-md bg-white"
      sandbox="allow-same-origin"
      title="Preview newsletter"
    />
  )
}
