'use client'

export default function PrintAction({ className, children }: { className?: string, children: React.ReactNode }) {
  return (
    <button onClick={() => window.print()} className={className}>
      {children}
    </button>
  )
}
