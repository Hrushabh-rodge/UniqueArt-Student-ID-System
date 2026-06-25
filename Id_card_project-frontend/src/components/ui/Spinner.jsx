export default function Spinner({ size = 8, text = '' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20">
      <div
        className={`w-${size} h-${size} rounded-full border-2 border-[#1e2a4a] border-t-transparent animate-spin`}
        style={{ width: size * 4, height: size * 4 }}
      />
      {text && <p className="text-xs text-slate-400 font-medium tracking-wide uppercase">{text}</p>}
    </div>
  );
}
