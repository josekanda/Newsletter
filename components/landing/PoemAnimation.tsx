'use client'

import { useEffect, useRef } from 'react'

interface PoemAnimationProps {
  poemHTML: string
  backgroundImageUrl?: string
  boyImageUrl?: string
}

export function PoemAnimation({ poemHTML, backgroundImageUrl, boyImageUrl }: PoemAnimationProps) {
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function adjustContentSize() {
      if (contentRef.current) {
        const viewportWidth = window.innerWidth
        const baseWidth = 1000
        const scaleFactor = viewportWidth < baseWidth ? (viewportWidth / baseWidth) * 0.9 : 1
        contentRef.current.style.transform = `scale(${scaleFactor})`
      }
    }
    adjustContentSize()
    window.addEventListener('resize', adjustContentSize)
    return () => window.removeEventListener('resize', adjustContentSize)
  }, [])

  return (
    <header className="hero-section">
      <div className="container">
        <div
          ref={contentRef}
          className="content"
          style={{ display: 'block', width: '1000px', height: '562px' }}
        >
          <div className="container-full">
            <div className="animated hue" />
            {backgroundImageUrl && (
              <img
                className="backgroundImage"
                src={backgroundImageUrl}
                alt="Background"
                onError={e => (e.currentTarget.style.display = 'none')}
              />
            )}
            {boyImageUrl && (
              <img
                className="boyImage"
                src={boyImageUrl}
                alt=""
                onError={e => (e.currentTarget.style.display = 'none')}
              />
            )}

            {/* Main cube */}
            <div className="container">
              <div className="cube">
                <div className="face top" />
                <div className="face bottom" />
                <div className="face left text" dangerouslySetInnerHTML={{ __html: poemHTML }} />
                <div className="face right text" dangerouslySetInnerHTML={{ __html: poemHTML }} />
                <div className="face front" />
                <div className="face back text" dangerouslySetInnerHTML={{ __html: poemHTML }} />
              </div>
            </div>

            {/* Reflection */}
            <div className="container-reflect">
              <div className="cube">
                <div className="face top" />
                <div className="face bottom" />
                <div className="face left text" dangerouslySetInnerHTML={{ __html: poemHTML }} />
                <div className="face right text" dangerouslySetInnerHTML={{ __html: poemHTML }} />
                <div className="face front" />
                <div className="face back text" dangerouslySetInnerHTML={{ __html: poemHTML }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
