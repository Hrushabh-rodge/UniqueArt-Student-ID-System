export default function StatsCard({ icon, label, value, sub, subColor, border }) {
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border-t-[3px] animate-fade-up"
      style={{ borderTopColor: border }}>
      <div className="flex items-start justify-between mb-2">
        <span className="text-2xl">{icon}</span>
        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-50"
          style={{ color: subColor }}>{sub}</span>
      </div>
      <p className="text-3xl font-bold text-[#1e2a4a]">{value}</p>
      <p className="text-xs text-slate-400 mt-0.5">{label}</p>
    </div>
  );
}