const VARIANTS = {
  green:  'bg-green-100 text-green-700',
  amber:  'bg-amber-100 text-amber-700',
  blue:   'bg-blue-100 text-blue-700',
  slate:  'bg-slate-100 text-slate-600',
  gold:   'text-[#1e2a4a]',
};

export default function Badge({ children, variant = 'slate' }) {
  return (
    <span
      className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-full ${VARIANTS[variant] || VARIANTS.slate}`}
      style={variant === 'gold' ? { background: '#c9a84c' } : {}}
    >
      {children}
    </span>
  );
}
