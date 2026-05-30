import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Bold, Italic, Underline } from 'lucide-react'

interface RichTextEditorProps {
  value: string
  onChange: (value: string) => void
}

export function RichTextEditor({ value, onChange }: RichTextEditorProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (ref.current && value !== ref.current.innerHTML) {
      ref.current.innerHTML = value
    }
  }, [value])

  const handleInput = () => {
    if (ref.current) {
      onChange(ref.current.innerHTML)
    }
  }

  return (
    <div className="border rounded-md focus-within:ring-1 focus-within:ring-ring bg-background">
      <div className="flex gap-1 p-1 border-b bg-muted/30">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => document.execCommand('bold', false)}
          className="h-8 w-8 p-0"
        >
          <Bold className="w-4 h-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => document.execCommand('italic', false)}
          className="h-8 w-8 p-0"
        >
          <Italic className="w-4 h-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => document.execCommand('underline', false)}
          className="h-8 w-8 p-0"
        >
          <Underline className="w-4 h-4" />
        </Button>
      </div>
      <div
        ref={ref}
        contentEditable
        onInput={handleInput}
        onBlur={handleInput}
        className="min-h-[400px] max-h-[800px] overflow-y-auto p-4 outline-none prose prose-sm sm:prose-base max-w-none prose-p:my-2"
        style={{ whiteSpace: 'pre-wrap' }}
      />
    </div>
  )
}
