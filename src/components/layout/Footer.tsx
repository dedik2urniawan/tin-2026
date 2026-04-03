export default function Footer() {
  return (
    <footer className="bg-slate-900 py-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-2xl font-bold text-white mb-2">TIN 2026 PERSAGI</h2>
        <p className="text-slate-400 mb-8 max-w-md mx-auto">
          Sinergi Keamanan Pangan, Ketahanan Gizi, dan Kesehatan Saluran Cerna.
        </p>
        <div className="text-slate-500 text-sm">
          &copy; {new Date().getFullYear()} DPP PERSAGI. All rights reserved. <br/>
          Developed by Bidang Publikasi dan Dokumentasi TIN 2026 & <a href="https://dedik2urniawan.github.io/" target="_blank" rel="noopener noreferrer" className="text-primary-500 hover:text-primary-400 font-medium transition-colors">DK</a>
        </div>
      </div>
    </footer>
  )
}
