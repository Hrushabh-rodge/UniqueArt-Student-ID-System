import { useState } from 'react';
import { RotateCcw } from 'lucide-react';

// ── Template definitions ──────────────────────────────
const TEMPLATES = {
  classic: {
    label: 'Classic Blue',
    front: {
      header: 'bg-[#0F1F3D]',
      headerText: 'text-white',
      body: 'bg-white',
      accent: '#C9A84C',
      border: 'border-[#0F1F3D]',
      photoRing: 'ring-4 ring-[#C9A84C]',
      badge: 'bg-[#0F1F3D] text-white',
    },
    back: {
      bg: 'bg-[#0F1F3D]',
      text: 'text-white',
      accent: '#C9A84C',
      stripe: 'bg-[#C9A84C]',
    },
  },
  modern: {
    label: 'Modern Dark',
    front: {
      header: 'bg-gradient-to-r from-slate-800 to-slate-900',
      headerText: 'text-cyan-400',
      body: 'bg-slate-900',
      accent: '#06b6d4',
      border: 'border-slate-700',
      photoRing: 'ring-4 ring-cyan-400',
      badge: 'bg-cyan-500 text-slate-900',
    },
    back: {
      bg: 'bg-slate-900',
      text: 'text-slate-100',
      accent: '#06b6d4',
      stripe: 'bg-cyan-500',
    },
  },
  emerald: {
    label: 'Emerald Pro',
    front: {
      header: 'bg-gradient-to-br from-emerald-800 to-emerald-950',
      headerText: 'text-white',
      body: 'bg-white',
      accent: '#10b981',
      border: 'border-emerald-700',
      photoRing: 'ring-4 ring-emerald-400',
      badge: 'bg-emerald-700 text-white',
    },
    back: {
      bg: 'bg-emerald-950',
      text: 'text-white',
      accent: '#34d399',
      stripe: 'bg-emerald-400',
    },
  },
  crimson: {
    label: 'Crimson Elite',
    front: {
      header: 'bg-gradient-to-r from-rose-900 to-red-900',
      headerText: 'text-yellow-300',
      body: 'bg-[#fdf6f0]',
      accent: '#dc2626',
      border: 'border-rose-800',
      photoRing: 'ring-4 ring-yellow-400',
      badge: 'bg-rose-800 text-white',
    },
    back: {
      bg: 'bg-rose-950',
      text: 'text-rose-50',
      accent: '#fbbf24',
      stripe: 'bg-yellow-400',
    },
  },
  minimal: {
    label: 'Slate Minimal',
    front: {
      header: 'bg-gray-100 border-b-2 border-gray-800',
      headerText: 'text-gray-800',
      body: 'bg-white',
      accent: '#374151',
      border: 'border-gray-300',
      photoRing: 'ring-2 ring-gray-400',
      badge: 'bg-gray-800 text-white',
    },
    back: {
      bg: 'bg-gray-50',
      text: 'text-gray-800',
      accent: '#374151',
      stripe: 'bg-gray-800',
    },
  },
};

export const TEMPLATE_OPTIONS = Object.entries(TEMPLATES).map(([key, val]) => ({
  key,
  label: val.label,
}));

// ── QR placeholder SVG ────────────────────────────────
function QRPlaceholder({ size = 56, color = '#fff' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
      <rect width="56" height="56" rx="4" fill="none"/>
      {/* QR pattern simulation */}
      {[0,1,2,3,4,5,6].map(r => [0,1,2,3,4,5,6].map(c => {
        const s = 7, p = 1;
        const x = c*(s+p)+1, y = r*(s+p)+1;
        // corners
        const inCorner = (r<3&&c<3)||(r<3&&c>3)||(r>3&&c<3);
        const fill = (Math.random() > 0.45 || inCorner) ? color : 'transparent';
        return <rect key={`${r}-${c}`} x={x} y={y} width={s} height={s} rx="1" fill={fill} opacity={0.85}/>;
      }))}
    </svg>
  );
}

// ── Card Front ────────────────────────────────────────
function CardFront({ student, org, tpl, flat = false }) {
  const t = TEMPLATES[tpl]?.front || TEMPLATES.classic.front;
  const initials = (student.studentName || 'S')
    .split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();

  // When flat=true, we remove the flip-card-front class so it's positioned normally
  const cls = flat
    ? `flex flex-col border-2 ${t.border}`
    : `flip-card-front flex flex-col border-2 ${t.border}`;

  return (
    <div className={cls} style={{ height: '100%', borderRadius: 12, overflow: 'hidden' }}>
      {/* Header */}
      <div className={`${t.header} px-4 py-3 flex items-center gap-3`}>
        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
          <span style={{ color: t.accent, fontSize: 12, fontWeight: 700 }}>
            {(org?.name||'ORG').slice(0,2).toUpperCase()}
          </span>
        </div>
        <div>
          <p className={`${t.headerText} font-semibold text-xs leading-tight`}>
            {org?.name || 'Institution Name'}
          </p>
          <p className={`text-xs opacity-60 ${t.headerText}`}>
            {org?.type === 'college' ? 'College ID Card' : 'School ID Card'}
          </p>
        </div>
      </div>

      {/* Body */}
      <div className={`${t.body} flex-1 flex flex-col items-center px-4 py-3 gap-2`}>
        {/* Photo */}
        <div className={`w-16 h-16 rounded-full overflow-hidden ${t.photoRing} flex-shrink-0 mt-1`}>
          {student.photo ? (
            <img src={student.photo} alt="photo" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xl font-bold"
              style={{ background: t.accent + '22', color: t.accent }}>
              {initials}
            </div>
          )}
        </div>

        {/* Name & ID */}
        <div className="text-center">
          <p className="font-bold text-sm leading-snug"
            style={{ fontFamily: "'Playfair Display', serif", color: t.accent === '#374151' ? '#111' : t.accent }}>
            {student.studentName || 'Student Name'}
          </p>
          <span className={`text-[10px] px-2 py-0.5 rounded-full ${t.badge} font-mono mt-0.5 inline-block`}>
            {student.idNumber || 'ID-XXXXXXX'}
          </span>
        </div>

        {/* Details grid */}
        <div className="w-full grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] mt-1">
          {[
            ['Class', student.className],
            ['Division', student.division],
            ['Roll No', student.rollNo],
            ['Contact', student.contactNo],
          ].map(([label, val]) => (
            <div key={label}>
              <span className="opacity-50 uppercase tracking-wide text-[9px]">{label}</span>
              <p className="font-semibold truncate">{val || '—'}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer stripe */}
      <div style={{ background: t.accent, height: 4 }} />
    </div>
  );
}

// ── Card Back ─────────────────────────────────────────
function CardBack({ student, org, tpl, flat = false }) {
  const t = TEMPLATES[tpl]?.back || TEMPLATES.classic.back;

  const cls = flat
    ? `flex flex-col ${t.bg}`
    : `flip-card-back flex flex-col ${t.bg}`;

  return (
    <div className={cls} style={{ height: '100%', borderRadius: 12, overflow: 'hidden' }}>
      {/* Magnetic stripe */}
      <div className={`${t.stripe} h-10 opacity-90 mt-6`} />

      <div className={`flex-1 px-4 py-4 flex flex-col gap-3 ${t.text}`}>
        {/* Signature strip */}
        <div className="border rounded px-3 py-2" style={{ borderColor: t.accent + '44' }}>
          <p className="text-[9px] uppercase tracking-widest opacity-50 mb-1">Signature</p>
          <div style={{ height: 28, borderBottom: `1px solid ${t.accent}88` }} />
        </div>

        {/* Address & contacts */}
        <div className="space-y-2 text-[10px]">
          <div>
            <p className="text-[9px] uppercase tracking-wider opacity-50">Address</p>
            <p className="font-medium leading-snug">{student.address || 'N/A'}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="text-[9px] uppercase opacity-50">Student</p>
              <p className="font-semibold">{student.contactNo || '—'}</p>
            </div>
            <div>
              <p className="text-[9px] uppercase opacity-50">Parent</p>
              <p className="font-semibold">{student.parentContactNo || '—'}</p>
            </div>
          </div>
        </div>

        {/* QR + issued */}
        <div className="flex items-end justify-between mt-auto">
          <div>
            <p className="text-[9px] uppercase opacity-50">Issued by</p>
            <p className="text-[10px] font-semibold">{org?.name || '—'}</p>
            <p className="text-[9px] opacity-40">
              {student.submittedAt ? new Date(student.submittedAt).toLocaleDateString('en-IN') : ''}
            </p>
          </div>
          <QRPlaceholder size={48} color={t.accent} />
        </div>
      </div>
    </div>
  );
}

// ── Main IDCard component ─────────────────────────────
// forceSide: 'front' | 'back' | null — when set, renders that side flatly (no flip animation)
export default function IDCard({ student, org, template = 'classic', interactive = true, forceSide = null }) {
  const [flipped, setFlipped] = useState(false);
  const tpl = template;

  // ── Flat render for print pages ─────────────────────────────────
  if (forceSide === 'front') {
    return (
      <div style={{ width: 208, height: 320, position: 'relative' }}>
        <CardFront student={student} org={org} tpl={tpl} flat={true} />
      </div>
    );
  }
  if (forceSide === 'back') {
    return (
      <div style={{ width: 208, height: 320, position: 'relative' }}>
        <CardBack student={student} org={org} tpl={tpl} flat={true} />
      </div>
    );
  }

  // ── Interactive flip render ─────────────────────────────────────
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`flip-card w-52 h-80 cursor-pointer ${flipped ? 'flipped' : ''}`}
        onClick={() => interactive && setFlipped(f => !f)}
        title="Click to flip"
      >
        <div className="flip-card-inner w-full h-full">
          <CardFront student={student} org={org} tpl={tpl} />
          <CardBack  student={student} org={org} tpl={tpl} />
        </div>
      </div>
      {interactive && (
        <button
          className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 transition-colors"
          onClick={() => setFlipped(f => !f)}
        >
          <RotateCcw size={10} /> {flipped ? 'See Front' : 'See Back'}
        </button>
      )}
    </div>
  );
}
