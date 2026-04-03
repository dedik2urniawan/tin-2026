'use client'

export default function PrintButton({ label }: { label: string }) {
  return (
    <button onClick={() => window.print()} className="fixed bottom-8 right-8 bg-slate-800 text-white font-bold px-6 py-3 rounded-full print:hidden shadow-xl hover:bg-slate-700 transition z-50">
      🖨️ {label}
    </button>
  )
}
