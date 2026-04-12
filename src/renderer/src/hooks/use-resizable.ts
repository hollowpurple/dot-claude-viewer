import { useCallback, useRef, useState } from 'react'

interface UseResizableOptions {
  defaultWidth: number
  minWidth: number
  maxWidth: number
}

interface UseResizableReturn {
  width: number
  handleMouseDown: (event: React.MouseEvent) => void
  isDragging: boolean
}

export function useResizable({
  defaultWidth,
  minWidth,
  maxWidth,
}: UseResizableOptions): UseResizableReturn {
  const [width, setWidth] = useState(defaultWidth)
  const [isDragging, setIsDragging] = useState(false)
  const startXRef = useRef(0)
  const startWidthRef = useRef(0)

  const handleMouseDown = useCallback(
    (event: React.MouseEvent) => {
      event.preventDefault()
      startXRef.current = event.clientX
      startWidthRef.current = width
      setIsDragging(true)

      const handleMouseMove = (moveEvent: MouseEvent): void => {
        const delta = moveEvent.clientX - startXRef.current
        const newWidth = Math.min(maxWidth, Math.max(minWidth, startWidthRef.current + delta))
        setWidth(newWidth)
      }

      const handleMouseUp = (): void => {
        setIsDragging(false)
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
        document.body.style.cursor = ''
        document.body.style.userSelect = ''
      }

      document.body.style.cursor = 'col-resize'
      document.body.style.userSelect = 'none'
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
    },
    [width, minWidth, maxWidth]
  )

  return { width, handleMouseDown, isDragging }
}
