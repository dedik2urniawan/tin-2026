import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import PrintButton from '@/components/ui/PrintButton'

export default async function PrintAbstractPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || user.email !== 'admin@tin2026.com') {
    redirect('/')
  }

  const { data: rawPaper } = await supabase.from('papers')
    .select('*')
    .eq('id', params.id)
    .single()

  let paper = rawPaper
  if (paper) {
    const { data: evtUser } = await supabase.from('users').select('*').eq('id', paper.user_id).maybeSingle()
    const { data: cfpUser } = await supabase.from('cfp_users').select('*').eq('id', paper.user_id).maybeSingle()
    paper = {
      ...paper,
      user: evtUser || cfpUser
    }
  }

  if (!paper) {
    return <div className="p-8 text-center text-red-500">Data abstrak tidak ditemukan.</div>
  }

  return (
    <main className="min-h-screen bg-slate-100 flex items-start justify-center p-4 sm:p-8 font-sans">
      <div className="w-full max-w-4xl bg-white shadow-2xl p-8 sm:p-12 mb-8 relative border border-slate-200 print:shadow-none print:border-none print:p-0 print:m-0">
        
        {/* Header Document */}
        <div className="border-b-4 border-slate-900 pb-6 mb-8 text-center">
          <h1 className="text-2xl font-black uppercase tracking-widest text-slate-900 mb-2">TIN 2026 OJS Proceedings</h1>
          <p className="text-slate-600 font-bold uppercase tracking-widest text-sm">Dokumen Cetak Ringkasan Abstrak</p>
        </div>

        {/* Metadata */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 bg-slate-50 p-6 border border-slate-200 rounded-sm">
          <div>
            <p className="text-xs uppercase tracking-widest text-slate-500 mb-1">Tanggal Submit</p>
            <p className="font-bold text-slate-900">{new Date(paper.created_at).toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'})}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-slate-500 mb-1">Submitter Akun</p>
            <p className="font-bold text-slate-900">{paper.user?.full_name}</p>
          </div>
          <div className="md:col-span-2">
            <p className="text-xs uppercase tracking-widest text-slate-500 mb-1">Author(s)</p>
            <p className="font-bold text-slate-900">{paper.authors}</p>
          </div>
        </div>

        {/* Paper Title */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900 leading-tight mb-2 text-center">{paper.title}</h2>
        </div>

        {/* Abstract Body */}
        <div className="border border-slate-200 rounded-sm p-8 bg-white print:border-none print:p-0">
          <div className="prose prose-slate max-w-none prose-h1:text-xl prose-h2:text-lg prose-p:text-justify prose-p:leading-relaxed" dangerouslySetInnerHTML={{ __html: paper.abstract }} />
        </div>

        {/* Footer info */}
        <div className="mt-12 pt-6 border-t border-slate-200 text-center text-xs text-slate-400">
          Dokumen ini di-generate otomatis oleh Sistem TIN 2026 pada {new Date().toLocaleString('id-ID')}
        </div>
      </div>

      {/* Floating Print Button Container */}
      <div className="fixed bottom-8 right-8 z-50 print:hidden flex flex-col gap-4">
        <PrintButton label="Cetak Dokumen" />
      </div>
      
      {/* Print Styles */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body {
            background-color: white !important;
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          @page {
            margin: 20mm;
          }
        }
      `}} />
    </main>
  )
}
