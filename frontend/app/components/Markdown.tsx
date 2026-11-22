'use client'
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

export default function Markdown({ children }: { children: string }) {
  return (
    <div className="font-manrope text-[15px] leading-[1.7] text-neutral-300">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => <p className="mb-4 last:mb-0">{children}</p>,
          strong: ({ children }) => <strong className="font-semibold text-neutral-100">{children}</strong>,
          h1: ({ children }) => <h3 className="mb-2 mt-6 text-base font-semibold text-neutral-100 first:mt-0">{children}</h3>,
          h2: ({ children }) => <h3 className="mb-2 mt-6 text-base font-semibold text-neutral-100 first:mt-0">{children}</h3>,
          h3: ({ children }) => <h3 className="mb-2 mt-6 text-base font-semibold text-neutral-100 first:mt-0">{children}</h3>,
          ul: ({ children }) => <ul className="mb-4 list-disc space-y-2 pl-5 marker:text-neutral-600 last:mb-0">{children}</ul>,
          ol: ({ children }) => <ol className="mb-4 list-decimal space-y-2 pl-5 marker:text-neutral-500 last:mb-0">{children}</ol>,
          a: ({ children, href }) => (
            <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-400 underline underline-offset-2 hover:text-blue-300">
              {children}
            </a>
          ),
          blockquote: ({ children }) => (
            <blockquote className="mb-4 border-l-2 border-neutral-700 pl-4 text-neutral-400">{children}</blockquote>
          ),
          code: ({ children }) => (
            <code className="rounded-md bg-neutral-800 px-1.5 py-0.5 text-[13px] text-neutral-200">{children}</code>
          ),
          pre: ({ children }) => (
            <pre className="mb-4 overflow-x-auto rounded-xl bg-neutral-900 p-4 text-[13px] leading-6 ring-1 ring-white/5 [&>code]:rounded-none [&>code]:bg-transparent [&>code]:p-0">
              {children}
            </pre>
          ),
          table: ({ children }) => (
            <div className="mb-4 overflow-x-auto rounded-xl ring-1 ring-white/10">
              <table className="w-full text-left text-sm">{children}</table>
            </div>
          ),
          th: ({ children }) => <th className="border-b border-white/10 bg-neutral-900 px-3 py-2 font-medium text-neutral-100">{children}</th>,
          td: ({ children }) => <td className="border-b border-white/5 px-3 py-2 last:border-0">{children}</td>,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}