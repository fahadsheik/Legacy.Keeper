import { Shield } from "lucide-react"

export function LeftPanel() {
  return (
    <div
      className="relative md:w-2/5 min-h-[260px] md:min-h-screen flex flex-col"
      style={{ background: "linear-gradient(160deg, #0a2642 60%, #1a4a7a 100%)" }}
    >
      <div className="p-8 flex items-center gap-3 z-10">
        <Shield className="w-7 h-7 text-white" />
        <span className="text-white text-xl font-bold tracking-tight">Legacy Keeper</span>
      </div>
      <div className="flex-1 flex items-center justify-center overflow-hidden relative">
        <div className="absolute inset-0 flex items-center justify-center opacity-20">
          <div className="w-72 h-72 rounded-full border-2 border-blue-300"
            style={{ background: "radial-gradient(circle at 35% 40%, rgba(100,160,255,0.3) 0%, transparent 60%)", boxShadow: "inset 0 0 60px rgba(100,160,255,0.2)" }} />
        </div>
        <div className="absolute inset-0 flex items-center justify-center opacity-10">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="absolute rounded-full border border-blue-200"
              style={{ width: `${(i + 1) * 80}px`, height: `${(i + 1) * 80}px` }} />
          ))}
        </div>
        <div className="relative z-10 text-blue-200 opacity-30">
          <svg viewBox="0 0 200 160" className="w-64 h-48" fill="currentColor">
            <ellipse cx="100" cy="155" rx="90" ry="10" opacity="0.3" />
            <circle cx="70" cy="60" r="18" />
            <path d="M50 90 Q70 80 90 90 L95 140 H45 Z" />
            <circle cx="130" cy="55" r="20" />
            <path d="M108 88 Q130 76 152 88 L158 140 H102 Z" />
          </svg>
        </div>
      </div>
    </div>
  )
}
