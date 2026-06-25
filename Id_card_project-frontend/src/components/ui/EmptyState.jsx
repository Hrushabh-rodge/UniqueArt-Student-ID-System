export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="py-20 text-center bg-white rounded-xl border border-slate-100">
      {Icon && <Icon size={40} className="mx-auto text-slate-200 mb-4" />}
      <p className="text-slate-500 font-medium text-sm">{title}</p>
      {description && <p className="text-slate-400 text-xs mt-1">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
