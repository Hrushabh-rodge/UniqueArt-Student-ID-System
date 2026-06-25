import { useState } from 'react';
import { RotateCcw } from 'lucide-react';

function QRPlaceholder({ size = 56, color = '#000' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
      <rect width="56" height="56" rx="4" fill="none"/>
      {[0,1,2,3,4,5,6].map(r => [0,1,2,3,4,5,6].map(c => {
        const s = 7, p = 1;
        const x = c*(s+p)+1, y = r*(s+p)+1;
        const inCorner = (r<3&&c<3)||(r<3&&c>3)||(r>3&&c<3);
        const fill = (Math.random() > 0.45 || inCorner) ? color : 'transparent';
        return <rect key={`${r}-${c}`} x={x} y={y} width={s} height={s} rx="1" fill={fill} opacity={0.85}/>;
      }))}
    </svg>
  );
}
const DIVISION_LABELS_MR = { A: "अ", B: "ब", C: "क", D: "ड", E: "इ" };

// Helper: check if a custom template is 2-sided
export function customCardIsTwoSided(customTemplate) {
  return customTemplate?.layout?.sides === 2;
}

// Flat (non-flipping) renderer for a specific side — used in print layouts
function FlatCustomSide({ fields, layout, student, side }) {
  const targetWidth = 208;
  const scale = targetWidth / (layout.width || 400);
  const scaledHeight = (layout.height || 600) * scale;

  const renderField = (field) => {
    if (field.type === 'text') {
      let value = student[field.fieldId] || field.label;
      if (field.fieldId === "division" && field.language === "mr" && student[field.fieldId]) { value = DIVISION_LABELS_MR[student[field.fieldId]] || value; }
      return (
        <div key={field.id} className="absolute truncate px-1"
          style={{
            left: field.x, top: field.y, width: field.width, height: field.height,
            fontSize: field.fontSize, fontWeight: field.fontWeight,
            fontFamily: field.fontFamily || 'inherit', fontStyle: field.fontStyle || 'normal',
            color: field.color, textAlign: field.textAlign,
            lineHeight: `${field.height}px`, zIndex: field.zIndex || 10
          }}>
          {value}
        </div>
      );
    } else if (field.type === 'static_text') {
      return (
        <div key={field.id} className="absolute break-words px-1"
          style={{
            left: field.x, top: field.y, width: field.width, height: field.height,
            fontSize: field.fontSize, fontWeight: field.fontWeight,
            fontFamily: field.fontFamily || 'inherit', fontStyle: field.fontStyle || 'normal',
            color: field.color, textAlign: field.textAlign,
            lineHeight: `${field.fontSize * 1.2}px`, zIndex: field.zIndex || 10
          }}>
          {field.textValue}
        </div>
      );
    } else if (field.type === 'image') {
      if (field.fieldId === 'photo') {
        return (
          <div key={field.id} className="absolute bg-slate-100 overflow-hidden"
            style={{ left: field.x, top: field.y, width: field.width, height: field.height, zIndex: field.zIndex || 10, borderRadius: field.shapeType === 'circle' ? '50%' : '0%' }}>
            {student.photo
              ? <img src={student.photo} alt="Student" className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-200 text-xs text-center p-1">Photo</div>
            }
          </div>
        );
      } else if (field.fieldId === 'qrCode') {
        return (
          <div key={field.id} className="absolute flex items-center justify-center"
            style={{ left: field.x, top: field.y, width: field.width, height: field.height, zIndex: field.zIndex || 10 }}>
            <QRPlaceholder size={Math.min(field.width, field.height)} color="#000" />
          </div>
        );
      } else {
        return (
          <div key={field.id} className="absolute bg-slate-100 overflow-hidden"
            style={{ left: field.x, top: field.y, width: field.width, height: field.height, zIndex: field.zIndex || 10, borderRadius: field.shapeType === 'circle' ? '50%' : '0%' }}>
            {student[field.fieldId]
              ? <img src={student[field.fieldId]} alt={field.label} className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-200 text-[10px] text-center p-1">{field.label}</div>
            }
          </div>
        );
      }
    } else if (field.type === 'shape') {
      return (
        <div key={field.id} className="absolute pointer-events-none"
          style={{
            left: field.x, top: field.y, width: field.width, height: field.height, zIndex: field.zIndex || 10,
            background: field.color, borderRadius: field.shapeType === 'circle' ? '50%' : '0%'
          }}/>
      );
    } else if (field.type === 'static_image') {
      return (
        <div key={field.id} className="absolute overflow-hidden pointer-events-none"
          style={{ left: field.x, top: field.y, width: field.width, height: field.height, zIndex: field.zIndex || 10, borderRadius: field.shapeType === 'circle' ? '50%' : '0%' }}>
          <img src={field.src} className="w-full h-full object-cover" alt="Static element" />
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ width: targetWidth, height: scaledHeight, position: 'relative', overflow: 'hidden', borderRadius: 12, border: '1px solid #e2e8f0' }}>
      <div className="absolute top-0 left-0" style={{ width: layout.width, height: layout.height, background: layout.bgColor || '#ffffff', transform: `scale(${scale})`, transformOrigin: 'top left' }}>
        {fields.filter(f => (f.side || 'front') === side).map(renderField)}
      </div>
    </div>
  );
}

// forceSide: 'front' | 'back' | null  — when set, renders that side flatly (no flip animation)
export default function CustomIDCard({ student, org, customTemplate, interactive = true, forceSide = null }) {
  const [flipped, setFlipped] = useState(false);

  if (!customTemplate || !customTemplate.layout) {
    return <div className="p-4 text-center text-sm text-red-500 bg-red-50 rounded">Custom template not found</div>;
  }

  const { layout, fields } = customTemplate;
  const targetWidth = 208;
  const scale = targetWidth / (layout.width || 400);
  const scaledHeight = (layout.height || 600) * scale;

  // ── Flat render (for print pages) ─────────────────────────────────────────
  if (forceSide) {
    return <FlatCustomSide fields={fields} layout={layout} student={student} side={forceSide} />;
  }

  // ── Interactive flip render ────────────────────────────────────────────────
  const renderField = (field) => {
    if (field.type === 'text') {
      let value = student[field.fieldId] || field.label;
      if (field.fieldId === "division" && field.language === "mr" && student[field.fieldId]) { value = DIVISION_LABELS_MR[student[field.fieldId]] || value; }
      return (
        <div key={field.id} className="absolute truncate px-1"
          style={{
            left: field.x, top: field.y, width: field.width, height: field.height,
            fontSize: field.fontSize, fontWeight: field.fontWeight,
            fontFamily: field.fontFamily || 'inherit', fontStyle: field.fontStyle || 'normal',
            color: field.color, textAlign: field.textAlign,
            lineHeight: `${field.height}px`, zIndex: field.zIndex || 10
          }}>
          {value}
        </div>
      );
    } else if (field.type === 'static_text') {
      return (
        <div key={field.id} className="absolute break-words px-1"
          style={{
            left: field.x, top: field.y, width: field.width, height: field.height,
            fontSize: field.fontSize, fontWeight: field.fontWeight,
            fontFamily: field.fontFamily || 'inherit', fontStyle: field.fontStyle || 'normal',
            color: field.color, textAlign: field.textAlign,
            lineHeight: `${field.fontSize * 1.2}px`, zIndex: field.zIndex || 10
          }}>
          {field.textValue}
        </div>
      );
    } else if (field.type === 'image') {
      if (field.fieldId === 'photo') {
        return (
          <div key={field.id} className="absolute bg-slate-100 overflow-hidden"
            style={{ left: field.x, top: field.y, width: field.width, height: field.height, zIndex: field.zIndex || 10, borderRadius: field.shapeType === 'circle' ? '50%' : '0%' }}>
            {student.photo
              ? <img src={student.photo} alt="Student" className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-200 text-xs text-center p-1">Photo</div>
            }
          </div>
        );
      } else if (field.fieldId === 'qrCode') {
        return (
          <div key={field.id} className="absolute flex items-center justify-center"
            style={{ left: field.x, top: field.y, width: field.width, height: field.height, zIndex: field.zIndex || 10 }}>
            <QRPlaceholder size={Math.min(field.width, field.height)} color="#000" />
          </div>
        );
      } else {
        return (
          <div key={field.id} className="absolute bg-slate-100 overflow-hidden"
            style={{ left: field.x, top: field.y, width: field.width, height: field.height, zIndex: field.zIndex || 10, borderRadius: field.shapeType === 'circle' ? '50%' : '0%' }}>
            {student[field.fieldId]
              ? <img src={student[field.fieldId]} alt={field.label} className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-200 text-[10px] text-center p-1">{field.label}</div>
            }
          </div>
        );
      }
    } else if (field.type === 'shape') {
      return (
        <div key={field.id} className="absolute pointer-events-none"
          style={{
            left: field.x, top: field.y, width: field.width, height: field.height, zIndex: field.zIndex || 10,
            background: field.color, borderRadius: field.shapeType === 'circle' ? '50%' : '0%'
          }}/>
      );
    } else if (field.type === 'static_image') {
      return (
        <div key={field.id} className="absolute overflow-hidden pointer-events-none"
          style={{ left: field.x, top: field.y, width: field.width, height: field.height, zIndex: field.zIndex || 10, borderRadius: field.shapeType === 'circle' ? '50%' : '0%' }}>
          <img src={field.src} className="w-full h-full object-cover" alt="Static element" />
        </div>
      );
    }
    return null;
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div 
        className={`flip-card cursor-pointer ${flipped ? 'flipped' : ''}`}
        style={{ width: targetWidth, height: scaledHeight }}
        onClick={() => interactive && setFlipped(!flipped)}
        title={interactive ? "Click to flip" : ""}
      >
        <div className="flip-card-inner">
          {/* Front Side */}
          <div className="flip-card-front bg-white border border-slate-200 shadow-sm">
            <div className="absolute top-0 left-0" style={{ width: layout.width, height: layout.height, background: layout.bgColor || '#ffffff', transform: `scale(${scale})`, transformOrigin: 'top left' }}>
              {fields.filter(f => (f.side || 'front') === 'front').map(renderField)}
            </div>
          </div>

          {/* Back Side */}
          <div className="flip-card-back bg-white border border-slate-200 shadow-sm">
            <div className="absolute top-0 left-0" style={{ width: layout.width, height: layout.height, background: layout.bgColor || '#ffffff', transform: `scale(${scale})`, transformOrigin: 'top left' }}>
              {fields.filter(f => (f.side || 'front') === 'back').map(renderField)}
            </div>
          </div>
        </div>
      </div>
      
      {layout.sides === 2 && interactive && (
        <button
          className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 transition-colors"
          onClick={(e) => { e.stopPropagation(); setFlipped(!flipped); }}
        >
          <RotateCcw size={10} /> {flipped ? 'See Front' : 'See Back'}
        </button>
      )}
    </div>
  );
}
