'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { ExternalLink, CheckCircle, Search, X, MessageSquare, AlertCircle, FileText, Printer } from 'lucide-react'
import { setPaperStatus } from './actions'

export default function PaperRowClient({ row }: { row: any }) {
  const [isAbstractOpen, setIsAbstractOpen] = useState(false)
  const [isRevisionOpen, setIsRevisionOpen] = useState(false)
  const [comment, setComment] = useState(row.reviewer_comment || '')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  async function handleAction(status: string) {
    setIsSubmitting(true)
    await setPaperStatus(row.id, status)
    setIsSubmitting(false)
  }

  async function handleRevisionSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsSubmitting(true)
    await setPaperStatus(row.id, 'revision', comment)
    setIsSubmitting(false)
    setIsRevisionOpen(false)
  }

  return (
    <>
      <tr className="hover:bg-slate-50 transition-colors">
        <td className="px-6 py-4 whitespace-nowrap">
          {new Date(row.created_at).toLocaleDateString('id-ID', {day: 'numeric', month:'short', year: 'numeric', hour: '2-digit', minute:'2-digit'})}
        </td>
        <td className="px-6 py-4">
          <div className="font-bold text-slate-900">{row.authors}</div>
          <div className="text-xs text-slate-500">Submiter: {row.user?.full_name}</div>
        </td>
        <td className="px-6 py-4 font-medium max-w-xs truncate" title={row.title}>{row.title}</td>
        <td className="px-6 py-4 text-center">
          <div className="flex flex-col items-center gap-2">
            {row.abstract && (
              <button onClick={() => setIsAbstractOpen(true)} className="inline-flex items-center px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors font-bold text-xs">
                <FileText className="w-4 h-4 mr-1" /> Cek Teks Abstrak
              </button>
            )}
            {row.file_url && (
              <a 
                href={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/papers/${row.file_url}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors font-bold text-xs"
              >
                <ExternalLink className="w-4 h-4 mr-1" /> Baca PDF
              </a>
            )}
            {!row.abstract && !row.file_url && (
              <span className="text-xs text-slate-400">Tidak ada data</span>
            )}
          </div>
        </td>
        <td className="px-6 py-4 text-center">
          {row.status === 'submitted' && <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">Menunggu Review</span>}
          {row.status === 'accepted' && <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">Diterima</span>}
          {row.status === 'rejected' && <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800">Ditolak</span>}
          {row.status === 'revision' && <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">Revisi Minor</span>}
        </td>
        <td className="px-6 py-4 text-center space-x-2 flex justify-center">
          <button 
             onClick={() => handleAction('accepted')} 
             disabled={row.status==='accepted' || isSubmitting} 
             className="inline-flex items-center px-3 py-1.5 bg-emerald-600 disabled:opacity-30 text-white font-bold rounded-lg hover:bg-emerald-500 transition-colors shadow-sm text-xs">
             Setuju
          </button>
          <button 
             onClick={() => setIsRevisionOpen(true)} 
             className="inline-flex items-center px-3 py-1.5 bg-blue-600 disabled:opacity-30 text-white font-bold rounded-lg hover:bg-blue-500 transition-colors shadow-sm text-xs">
             Revisi
          </button>
        </td>
      </tr>

      {/* Modals using Portal to avoid rendering div inside tbody */}
      {mounted && isAbstractOpen && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900 line-clamp-1 pr-4">Abstrak: {row.title}</h3>
              <button onClick={() => setIsAbstractOpen(false)} className="text-slate-400 hover:text-slate-600 shrink-0"><X className="w-6 h-6"/></button>
            </div>
            <div className="p-6 overflow-y-auto prose prose-slate max-w-none prose-sm flex-1 print-content" dangerouslySetInnerHTML={{ __html: row.abstract }} />
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-between items-center rounded-b-2xl">
              <a href={`/admin/papers/${row.id}/print`} target="_blank" className="px-5 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition shadow-sm inline-flex items-center text-sm">
                <Printer className="w-4 h-4 mr-2" /> Konversi / Cetak PDF
              </a>
              <button onClick={() => setIsAbstractOpen(false)} className="px-5 py-2.5 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300 transition focus:outline-none text-sm">Tutup Pemisah</button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {mounted && isRevisionOpen && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900 flex items-center"><MessageSquare className="w-5 h-5 mr-2 text-blue-500"/> Catatan Revisi Reviewer</h3>
              <button onClick={() => setIsRevisionOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="w-6 h-6"/></button>
            </div>
            <form onSubmit={handleRevisionSubmit} className="p-6">
              <p className="text-sm text-slate-600 mb-4">Berikan catatan revisi untuk *{row.title}*. Catatan akan dinotifikasikan ke Dashboard Peserta.</p>
              <textarea 
                value={comment}
                required
                onChange={e => setComment(e.target.value)}
                placeholder="Tulis detail catatan kepada submitter di sini..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none h-32 resize-none"
              ></textarea>
              <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={() => setIsRevisionOpen(false)} className="px-5 py-2.5 bg-white text-slate-600 font-bold rounded-xl hover:bg-slate-50 border border-slate-200 transition">Batal</button>
                <button type="submit" disabled={isSubmitting} className="px-5 py-2.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition shadow-sm">
                  {isSubmitting ? 'Memproses...' : 'Kirim Catatan Revisi'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
