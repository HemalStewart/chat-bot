import { memo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export const MarkdownMessage = memo(({ content }: { content: string }) => {
  return (
    <div className="text-body-lg text-ql-text [&>*:first-child]:mt-0">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="mt-6 text-headline-md text-white">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="mt-6 text-headline-sm text-white">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-5 text-body-lg font-semibold text-white">{children}</h3>
          ),
          h4: ({ children }) => <h4 className="ql-kicker mt-4">{children}</h4>,
          p: ({ children }) => <p className="mt-3 leading-7">{children}</p>,
          ul: ({ children }) => (
            <ul className="mt-3 list-disc space-y-1.5 pl-5 marker:text-zinc-500">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 marker:font-mono marker:text-zinc-500">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="pl-1 leading-7">{children}</li>,
          strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
          em: ({ children }) => <em className="text-ql-muted">{children}</em>,
          a: ({ children, href }) => (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="text-white underline decoration-zinc-600 underline-offset-4 hover:decoration-white"
            >
              {children}
            </a>
          ),
          blockquote: ({ children }) => (
            <blockquote className="mt-3 border-l-2 border-white pl-4 text-ql-muted">{children}</blockquote>
          ),
          hr: () => <hr className="my-6 border-zinc-800" />,
          pre: ({ children }) => (
            <pre className="mt-3 overflow-x-auto rounded-md border border-zinc-800 bg-ql-canvas p-4 font-mono text-body-sm leading-6 text-ql-text [&_code]:bg-transparent [&_code]:p-0">
              {children}
            </pre>
          ),
          code: ({ children, className }) => (
            <code
              className={`rounded border border-zinc-800 bg-ql-highest/60 px-1.5 py-0.5 font-mono text-[0.85em] text-white ${className ?? ""}`}
            >
              {children}
            </code>
          ),
          table: ({ children }) => (
            <div className="mt-4 overflow-x-auto rounded-md border border-zinc-800">
              <table className="w-full border-collapse text-left text-body-sm">{children}</table>
            </div>
          ),
          thead: ({ children }) => <thead className="bg-ql-low">{children}</thead>,
          th: ({ children }) => (
            <th className="border-b border-zinc-800 px-3 py-2 font-mono text-label-sm font-medium uppercase tracking-[0.1em] text-ql-subtle">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-b border-zinc-800/70 px-3 py-2 font-mono text-ql-text">{children}</td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
});

MarkdownMessage.displayName = "MarkdownMessage";
