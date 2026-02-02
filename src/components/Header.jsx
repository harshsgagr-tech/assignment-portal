import { Upload, GraduationCap } from 'lucide-react'

export default function Header({ onUploadClick }) {
  return (
    <header className="bg-[#161b22] border-b border-[#30363d] sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-semibold text-white tracking-tight">
            Assignment Portal
          </h1>
        </div>
        
        <button
          onClick={onUploadClick}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#238636] hover:bg-[#2ea043] text-white text-sm font-medium rounded-lg transition-all duration-200 shadow-lg shadow-green-500/10 hover:shadow-green-500/20"
        >
          <Upload className="w-4 h-4" />
          Upload Calendar File
        </button>
      </div>
    </header>
  )
}
