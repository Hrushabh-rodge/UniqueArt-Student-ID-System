import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getOrgById, updateOrgCustomTemplate } from '../../utils/storage';
import { ID_PRESETS } from '../../utils/presets';
import { Save, ArrowLeft, Image as ImageIcon, Type, Move, Upload, Trash2, Smartphone, Circle, Square, ImagePlus, Copy, AlignCenter, LayoutTemplate, Layers, ChevronUp, ChevronDown, ArrowUp, ArrowDown, Triangle, Minus, Sticker, Underline, Strikethrough, AlignJustify, X } from 'lucide-react';
import { ReactTransliterate } from "react-transliterate";
import "react-transliterate/dist/index.css";

const PRESET_PNGS = [
  { name: 'WhatsApp', src: 'https://img.icons8.com/color/96/whatsapp--v1.png' },
  { name: 'Facebook', src: 'https://img.icons8.com/color/96/facebook-new.png' },
  { name: 'Gmail', src: 'https://img.icons8.com/color/96/gmail-new.png' },
  { name: 'LinkedIn', src: 'https://img.icons8.com/color/96/linkedin.png' },
  { name: 'Balloons', src: 'https://img.icons8.com/color/96/balloons.png' },
];

const STANDARD_FIELDS = [
  { id: 'studentName', label: 'Student Name', type: 'text' },
  { id: 'className', label: 'Class', type: 'text' },
  { id: 'division', label: 'Division', type: 'text' },
  { id: 'rollNo', label: 'Roll Number', type: 'text' },
  { id: 'contactNo', label: 'Contact No', type: 'text' },
  { id: 'bloodGroup', label: 'Blood Group', type: 'text' },
  { id: 'address', label: 'Address', type: 'text' },
  { id: 'dob', label: 'Date of Birth', type: 'text' },
  { id: 'photo', label: 'Student Photo', type: 'image' },
  { id: 'qrCode', label: 'QR Code', type: 'image' }
];

export default function TemplateEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const canvasRef = useRef(null);

  const [org, setOrg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [bgImage, setBgImage] = useState(null);
  const [layout, setLayout] = useState({ orientation: 'portrait', width: 340, height: 540, bgColor: '#ffffff', sides: 1 });
  const [fields, setFields] = useState([]);
  const [activeSide, setActiveSide] = useState('front');
  
  const [selectedFieldId, setSelectedFieldId] = useState(null);
  const [draggingField, setDraggingField] = useState(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [snapGuides, setSnapGuides] = useState([]);
  const [editingTextId, setEditingTextId] = useState(null);
  const [showPngPopup, setShowPngPopup] = useState(false);
  const [showCustomFieldModal, setShowCustomFieldModal] = useState(false);
  const [customFieldConfig, setCustomFieldConfig] = useState({ label: '', dataType: 'text' });
  
  const [resizingHandle, setResizingHandle] = useState(null);
  const [initialRect, setInitialRect] = useState(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedFieldId) removeField(selectedFieldId);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedFieldId, fields]);

  useEffect(() => {
    const fetchOrg = async () => {
      setLoading(true);
      try {
        const data = await getOrgById(id);
        if (data.message) {
          alert(data.message);
          navigate('/admin/organizations');
          return;
        }
        setOrg(data);
        if (data.customTemplate) {
          if (data.customTemplate.layout) setLayout(data.customTemplate.layout);
          if (data.customTemplate.fields) setFields(data.customTemplate.fields);
        }
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchOrg();
  }, [id]);


  const handleStaticImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const newId = 'staticImage_' + Date.now();
      setFields([...fields, {
        id: newId, fieldId: 'static_image', label: 'Custom Image', type: 'static_image',
        src: ev.target.result, x: 50, y: 50, width: 100, height: 100, zIndex: 5, side: activeSide
      }]);
      setSelectedFieldId(newId);
    };
    reader.readAsDataURL(file);
    e.target.value = null;
  };

  const addShape = (shapeType) => {
    const newId = shapeType + '_' + Date.now();
    let width = 100, height = 100;
    if (shapeType === 'line') {
      height = 4;
      width = 150;
    }
    setFields([...fields, {
      id: newId, fieldId: 'shape', label: shapeType.charAt(0).toUpperCase() + shapeType.slice(1), type: 'shape', shapeType,
      x: 50, y: 50, width, height, color: '#e2e8f0', zIndex: 1, side: activeSide
    }]);
    setSelectedFieldId(newId);
  };

  const addField = (templateField) => {
    const newId = templateField.id + '_' + Date.now();
    setFields([...fields, {
      id: newId,
      fieldId: templateField.id,
      label: templateField.label,
      type: templateField.type,
      x: 50,
      y: 50,
      width: templateField.type === 'image' ? 80 : 150,
      height: templateField.type === 'image' ? 80 : 30,
      fontSize: 14,
      fontWeight: 'normal',
      fontFamily: 'inherit',
      fontStyle: 'normal',
      color: '#000000',
      textAlign: 'left',
      zIndex: 10,
      side: activeSide
    }]);
    setSelectedFieldId(newId);
  };

  const removeField = (idToRemove) => {
    setFields(fields.filter(f => f.id !== idToRemove));
    if (selectedFieldId === idToRemove) setSelectedFieldId(null);
  };

  const duplicateField = () => {
    const field = fields.find(f => f.id === selectedFieldId);
    if (!field) return;
    const newId = field.fieldId + '_' + Date.now();
    setFields([...fields, { ...field, id: newId, x: field.x + 20, y: field.y + 20 }]);
    setSelectedFieldId(newId);
  };

  const bringToFront = () => {
    if (!selectedFieldId) return;
    const maxZ = Math.max(...fields.map(f => f.zIndex || 10), 10);
    updateSelectedField({ zIndex: maxZ + 1 });
  };

  const sendToBack = () => {
    if (!selectedFieldId) return;
    const minZ = Math.min(...fields.map(f => f.zIndex || 10), 10);
    updateSelectedField({ zIndex: Math.max(1, minZ - 1) });
  };

  const applyPreset = (preset) => {
    if (fields.length > 0 && !window.confirm("This will replace your current layout. Continue?")) return;
    setLayout({ ...preset.layout, sides: preset.layout.sides || 1 });
    setFields(preset.fields.map(f => ({ ...f, side: f.side || 'front' })));
    setSelectedFieldId(null);
    setActiveSide('front');
  };

  const updateSelectedField = (updates) => {
    setFields(fields.map(f => f.id === selectedFieldId ? { ...f, ...updates } : f));
  };

  const handlePointerDown = (e, field) => {
    e.stopPropagation();
    if (selectedFieldId !== field.id) setSelectedFieldId(field.id);
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - field.x;
    const y = e.clientY - rect.top - field.y;
    setDraggingField(field.id);
    setOffset({ x, y });
  };

  const handlePointerDownHandle = (e, handle, field) => {
    e.stopPropagation();
    setSelectedFieldId(field.id);
    setResizingHandle(handle);
    setInitialRect({ ...field, pointerX: e.clientX, pointerY: e.clientY });
  };

  const handlePointerMove = (e) => {
    if (resizingHandle && initialRect) {
      let dx = e.clientX - initialRect.pointerX;
      let dy = e.clientY - initialRect.pointerY;
      
      let newWidth = initialRect.width;
      let newHeight = initialRect.height;
      let newX = initialRect.x;
      let newY = initialRect.y;

      if (resizingHandle.includes('e')) newWidth = Math.max(20, initialRect.width + dx);
      if (resizingHandle.includes('s')) newHeight = Math.max(20, initialRect.height + dy);
      if (resizingHandle.includes('w')) {
        newWidth = Math.max(20, initialRect.width - dx);
        newX = initialRect.x + (initialRect.width - newWidth);
      }
      if (resizingHandle.includes('n')) {
        newHeight = Math.max(20, initialRect.height - dy);
        newY = initialRect.y + (initialRect.height - newHeight);
      }

      // Auto-scale font size if it's text
      const field = fields.find(f => f.id === selectedFieldId);
      let newFontSize = field.fontSize;
      if (field?.type === 'text') {
         newFontSize = Math.max(8, Math.round(newHeight * 0.8));
      }

      setFields(fields.map(f => f.id === selectedFieldId ? { 
        ...f, width: newWidth, height: newHeight, x: newX, y: newY,
        ...(f.type === 'text' ? { fontSize: newFontSize } : {})
      } : f));
      return;
    }

    if (!draggingField) return;
    const rect = canvasRef.current.getBoundingClientRect();
    let nextX = e.clientX - rect.left - offset.x;
    let nextY = e.clientY - rect.top - offset.y;
    
    const guides = [];
    const SNAP_THRESH = 8;
    const field = fields.find(f => f.id === draggingField);
    if (field) {
      const centerX = layout.width / 2;
      const centerY = layout.height / 2;
      
      // Center Snapping
      if (Math.abs(nextX + field.width / 2 - centerX) < SNAP_THRESH) {
        nextX = centerX - field.width / 2;
        guides.push({ type: 'v', pos: centerX });
      }
      if (Math.abs(nextY + field.height / 2 - centerY) < SNAP_THRESH) {
        nextY = centerY - field.height / 2;
        guides.push({ type: 'h', pos: centerY });
      }

      // Edge Snapping to other fields
      fields.forEach(f => {
        if (f.id === draggingField) return;
        if (Math.abs(nextX - f.x) < SNAP_THRESH) { nextX = f.x; guides.push({ type: 'v', pos: f.x }); }
        if (Math.abs(nextY - f.y) < SNAP_THRESH) { nextY = f.y; guides.push({ type: 'h', pos: f.y }); }
      });
    }

    setSnapGuides(guides);
    setFields(fields.map(f => f.id === draggingField ? { ...f, x: nextX, y: nextY } : f));
  };

  const handlePointerUp = () => {
    setDraggingField(null);
    setResizingHandle(null);
    setSnapGuides([]);
  };

  const handleSave = async () => {
    setSaving(true);
    const customTemplate = { layout, fields };
    try {
      await updateOrgCustomTemplate(id, customTemplate);
      alert('Template saved successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to save template');
    }
    setSaving(false);
  };

  if (loading) return <div className="p-10 text-center">Loading editor...</div>;

  const selectedField = fields.find(f => f.id === selectedFieldId);

  return (
    <div className="h-screen flex flex-col bg-slate-50 overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/admin/organizations')} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-lg font-bold text-[#1e2a4a]" style={{fontFamily:"'Playfair Display',serif"}}>
              ID Template Editor
            </h1>
            <p className="text-xs text-slate-400 font-medium">{org?.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-[#1e2a4a] text-white rounded-xl text-sm font-bold shadow-md hover:bg-[#15203b] transition-all disabled:opacity-50">
            <Save size={16} /> {saving ? 'Saving...' : 'Save Template'}
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Tools */}
        <div className="w-64 bg-white border-r border-slate-200 flex flex-col overflow-y-auto z-10 shadow-sm">
          <div className="p-5 border-b border-slate-100">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Layout Settings</h3>
            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">Orientation</label>
                <div className="flex bg-slate-100 rounded-lg p-1">
                  <button onClick={() => setLayout({ orientation: 'portrait', width: 340, height: 540 })} className={`flex-1 text-xs py-1.5 rounded-md font-medium transition-colors ${layout.orientation === 'portrait' ? 'bg-white shadow-sm text-[#1e2a4a]' : 'text-slate-500 hover:text-slate-700'}`}>
                    Portrait
                  </button>
                  <button onClick={() => setLayout({ orientation: 'landscape', width: 540, height: 340 })} className={`flex-1 text-xs py-1.5 rounded-md font-medium transition-colors ${layout.orientation === 'landscape' ? 'bg-white shadow-sm text-[#1e2a4a]' : 'text-slate-500 hover:text-slate-700'}`}>
                    Landscape
                  </button>
                </div>
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">ID Card Sides</label>
                <div className="flex bg-slate-100 rounded-lg p-1 mb-4">
                  <button onClick={() => setLayout({ ...layout, sides: 1 })} className={`flex-1 text-[10px] py-1.5 rounded-md font-bold transition-all ${layout.sides === 1 ? 'bg-white shadow-sm text-[#c9a84c]' : 'text-slate-400'}`}>
                    1 Side
                  </button>
                  <button onClick={() => setLayout({ ...layout, sides: 2 })} className={`flex-1 text-[10px] py-1.5 rounded-md font-bold transition-all ${layout.sides === 2 ? 'bg-white shadow-sm text-[#c9a84c]' : 'text-slate-400'}`}>
                    2 Sides
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">Layout Presets</label>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {ID_PRESETS.map(preset => (
                    <button key={preset.id} onClick={() => applyPreset(preset)} className="text-[10px] font-bold p-2 bg-slate-50 border border-slate-200 rounded text-slate-600 hover:border-[#c9a84c] hover:bg-[#c9a84c]/10 transition-colors text-left truncate flex items-center gap-1" title={preset.name}>
                      <LayoutTemplate size={12} className="shrink-0" />
                      <span className="truncate">{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">Background Design</label>
                <div className="grid grid-cols-5 gap-1.5 mb-3">
                  {/* Solid Colors */}
                  {['#ffffff', '#0f172a', '#1e293b', '#c9a84c', '#dc2626'].map(color => (
                    <button key={color} onClick={() => setLayout({...layout, bgColor: color})} className="w-full aspect-square rounded-md border border-slate-200 cursor-pointer hover:scale-110 transition-transform" style={{background: color}} title={color} />
                  ))}
                  {/* Gradients */}
                  {[
                    'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                    'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
                    'linear-gradient(135deg, #064e3b 0%, #10b981 100%)',
                    'linear-gradient(135deg, #7f1d1d 0%, #ef4444 100%)',
                    'linear-gradient(135deg, #c9a84c 0%, #fef08a 100%)'
                  ].map((grad, i) => (
                    <button key={i} onClick={() => setLayout({...layout, bgColor: grad})} className="w-full aspect-square rounded-md border border-slate-200 cursor-pointer hover:scale-110 transition-transform" style={{background: grad}} title="Gradient" />
                  ))}
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <input type="color" value={layout.bgColor?.startsWith('#') ? layout.bgColor : '#ffffff'} onChange={(e) => setLayout({ ...layout, bgColor: e.target.value })} className="w-8 h-8 rounded border-0 p-0 cursor-pointer" />
                  <input type="text" value={layout.bgColor || '#ffffff'} onChange={(e) => setLayout({ ...layout, bgColor: e.target.value })} className="flex-1 w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs font-mono" placeholder="#hex or gradient" />
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 border-b border-slate-100">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Graphics & Elements</h3>
            <div className="grid grid-cols-4 gap-2 mb-3">
              <button onClick={() => addField({ id: 'customText', label: 'Custom Text', type: 'static_text', textValue: 'Heading' })} className="flex flex-col items-center gap-1 p-2 bg-slate-50 border border-slate-100 rounded-lg hover:border-[#c9a84c] transition-all text-slate-600">
                <Type size={16} />
                <span className="text-[9px] font-medium">Text</span>
              </button>
              <button onClick={() => addShape('rectangle')} className="flex flex-col items-center gap-1 p-2 bg-slate-50 border border-slate-100 rounded-lg hover:border-[#c9a84c] transition-all text-slate-600">
                <Square size={16} />
                <span className="text-[9px] font-medium">Rect</span>
              </button>
              <button onClick={() => addShape('circle')} className="flex flex-col items-center gap-1 p-2 bg-slate-50 border border-slate-100 rounded-lg hover:border-[#c9a84c] transition-all text-slate-600">
                <Circle size={16} />
                <span className="text-[9px] font-medium">Circle</span>
              </button>
              <button onClick={() => addShape('triangle')} className="flex flex-col items-center gap-1 p-2 bg-slate-50 border border-slate-100 rounded-lg hover:border-[#c9a84c] transition-all text-slate-600">
                <Triangle size={16} />
                <span className="text-[9px] font-medium">Tri</span>
              </button>
              <button onClick={() => addShape('line')} className="flex flex-col items-center gap-1 p-2 bg-slate-50 border border-slate-100 rounded-lg hover:border-[#c9a84c] transition-all text-slate-600">
                <Minus size={16} />
                <span className="text-[9px] font-medium">Line</span>
              </button>
              <label className="flex flex-col items-center gap-1 p-2 bg-slate-50 border border-slate-100 rounded-lg hover:border-[#c9a84c] transition-all text-slate-600 cursor-pointer">
                <ImagePlus size={16} />
                <span className="text-[9px] font-medium">Upload</span>
                <input type="file" accept="image/*" onChange={handleStaticImageUpload} className="hidden" />
              </label>
              <button onClick={() => setShowPngPopup(!showPngPopup)} className="flex flex-col items-center gap-1 p-2 bg-slate-50 border border-slate-100 rounded-lg hover:border-[#c9a84c] transition-all text-slate-600">
                <Sticker size={16} />
                <span className="text-[9px] font-medium">PNGs</span>
              </button>
            </div>
            
            {showPngPopup && (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 mt-2 grid grid-cols-4 gap-2 animate-fade-in">
                 {PRESET_PNGS.map((png, idx) => (
                    <button key={idx} onClick={() => {
                        const newId = 'staticImage_' + Date.now();
                        setFields([...fields, {
                          id: newId, fieldId: 'static_image', label: png.name, type: 'static_image',
                          src: png.src, x: 50, y: 50, width: 40, height: 40, zIndex: 5, side: activeSide
                        }]);
                        setSelectedFieldId(newId);
                        setShowPngPopup(false);
                    }} className="flex justify-center items-center p-1 hover:scale-110 transition-transform" title={png.name}>
                       <img src={png.src} alt={png.name} className="w-8 h-8 object-contain" />
                    </button>
                 ))}
              </div>
            )}
          </div>

          <div className="p-5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Add Fields</h3>
            <p className="text-[10px] text-slate-400 mb-3">Click to add a field to the canvas. Fields added here will appear in the student form.</p>
            <div className="grid grid-cols-2 gap-2">
              {STANDARD_FIELDS.map(sf => (
                <button key={sf.id} onClick={() => addField(sf)} className="flex flex-col items-center gap-1 p-3 bg-slate-50 border border-slate-100 rounded-xl hover:border-[#c9a84c] hover:bg-[#c9a84c]/5 transition-all text-slate-600 hover:text-[#1e2a4a]">
                  {sf.type === 'text' ? <Type size={16} /> : <ImageIcon size={16} />}
                  <span className="text-[10px] font-medium text-center">{sf.label}</span>
                </button>
              ))}
              <button onClick={() => setShowCustomFieldModal(true)} className="col-span-2 w-full flex items-center justify-center gap-1 px-3 py-2 bg-[#f0ede5] border border-[#c9a84c]/30 rounded-lg text-sm text-[#1e2a4a] hover:bg-[#c9a84c]/10 transition-colors font-medium">
                + Custom Field
              </button>
            </div>
          </div>
        </div>

        {/* Center Canvas */}
        <div 
          className="flex-1 bg-slate-100 overflow-hidden flex flex-col relative select-none"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          {/* Contextual Toolbar */}
          {selectedField && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-200 p-2 flex flex-wrap justify-center items-center gap-1.5 z-50 animate-fade-up max-w-[95%]">
               {/* Font family */}
               <select value={selectedField.fontFamily || 'inherit'} onChange={e => updateSelectedField({ fontFamily: e.target.value })} className="text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 outline-none hover:bg-slate-100 transition-colors">
                 <option value="inherit">Default Font</option>
                 <option value="Arial, sans-serif">Arial</option>
                 <option value="'Times New Roman', serif">Times New Roman</option>
                 <option value="'Playfair Display', serif">Playfair Display</option>
                 <option value="'Courier New', monospace">Courier</option>
               </select>
               <div className="w-px h-5 bg-slate-200 mx-1"></div>
               {/* Font size */}
               <input type="number" value={selectedField.fontSize} onChange={e => updateSelectedField({ fontSize: parseInt(e.target.value)||12 })} className="w-12 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-1 py-1.5 text-center outline-none hover:bg-slate-100 transition-colors" />
               <div className="w-px h-5 bg-slate-200 mx-1"></div>
               {/* Font styling */}
               <button onClick={() => updateSelectedField({ fontWeight: selectedField.fontWeight === 'bold' ? 'normal' : 'bold' })} className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${selectedField.fontWeight === 'bold' ? 'bg-[#1e2a4a] text-white' : 'text-slate-600 hover:bg-slate-100'}`}><span className="font-bold font-serif">B</span></button>
               <button onClick={() => updateSelectedField({ fontStyle: selectedField.fontStyle === 'italic' ? 'normal' : 'italic' })} className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${selectedField.fontStyle === 'italic' ? 'bg-[#1e2a4a] text-white' : 'text-slate-600 hover:bg-slate-100'}`}><span className="italic font-serif">I</span></button>
               <button onClick={() => updateSelectedField({ textDecoration: selectedField.textDecoration === 'underline' ? 'none' : 'underline' })} className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${selectedField.textDecoration === 'underline' ? 'bg-[#1e2a4a] text-white' : 'text-slate-600 hover:bg-slate-100'}`}><Underline size={14} /></button>
               <button onClick={() => updateSelectedField({ textDecoration: selectedField.textDecoration === 'line-through' ? 'none' : 'line-through' })} className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${selectedField.textDecoration === 'line-through' ? 'bg-[#1e2a4a] text-white' : 'text-slate-600 hover:bg-slate-100'}`}><Strikethrough size={14} /></button>
               <div className="w-px h-5 bg-slate-200 mx-1"></div>
               {/* Alignment */}
               <button onClick={() => updateSelectedField({ textAlign: 'left' })} className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${selectedField.textAlign === 'left' ? 'bg-slate-200 text-[#1e2a4a]' : 'text-slate-600 hover:bg-slate-100'}`}>⇤</button>
               <button onClick={() => updateSelectedField({ textAlign: 'center' })} className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${selectedField.textAlign === 'center' ? 'bg-slate-200 text-[#1e2a4a]' : 'text-slate-600 hover:bg-slate-100'}`}>⇥⇤</button>
               <button onClick={() => updateSelectedField({ textAlign: 'right' })} className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${selectedField.textAlign === 'right' ? 'bg-slate-200 text-[#1e2a4a]' : 'text-slate-600 hover:bg-slate-100'}`}>⇥</button>
               <button onClick={() => updateSelectedField({ textAlign: 'justify' })} className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${selectedField.textAlign === 'justify' ? 'bg-slate-200 text-[#1e2a4a]' : 'text-slate-600 hover:bg-slate-100'}`}><AlignJustify size={14} /></button>
               <div className="w-px h-5 bg-slate-200 mx-1"></div>
               {/* Color */}
               <input type="color" value={selectedField.color} onChange={e => updateSelectedField({ color: e.target.value })} className="w-7 h-7 p-0 border border-slate-200 rounded-lg cursor-pointer overflow-hidden" />
               <div className="w-px h-5 bg-slate-200 mx-1"></div>
               {/* Layers */}
               <button onClick={() => updateSelectedField({ zIndex: (selectedField.zIndex||10) + 1 })} className="p-1.5 rounded-lg hover:bg-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-wide px-2 transition-colors">Front</button>
               <button onClick={() => updateSelectedField({ zIndex: Math.max(1, (selectedField.zIndex||10) - 1) })} className="p-1.5 rounded-lg hover:bg-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-wide px-2 transition-colors">Back</button>
            </div>
          )}

          {/* Side Switcher (Tabs) */}
          {layout.sides === 2 && (
            <div className="flex items-center justify-center pt-4 z-20">
              <div className="bg-white rounded-full p-1 shadow-sm border border-slate-200 flex items-center">
                <button 
                  onClick={() => { setActiveSide('front'); setSelectedFieldId(null); }}
                  className={`px-6 py-1.5 rounded-full text-xs font-bold transition-all ${activeSide === 'front' ? 'bg-[#c9a84c] text-white' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  Front Side
                </button>
                <button 
                  onClick={() => { setActiveSide('back'); setSelectedFieldId(null); }}
                  className={`px-6 py-1.5 rounded-full text-xs font-bold transition-all ${activeSide === 'back' ? 'bg-[#c9a84c] text-white' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  Back Side
                </button>
              </div>
            </div>
          )}

          <div className="flex-1 overflow-auto flex items-center justify-center p-10 cursor-default" onPointerDown={(e) => { if (e.target === e.currentTarget) setSelectedFieldId(null); }}>
            {/* Visual Canvas Wrapper for shadowing */}
            <div className="relative shadow-2xl rounded-lg overflow-hidden" style={{ width: layout.width, height: layout.height, background: layout.bgColor || '#ffffff' }}>
            
            {/* Background Image Layer (Faint Reference) */}
            {bgImage && activeSide === 'front' && (
              <img src={bgImage} alt="background reference" className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-20 mix-blend-overlay" />
            )}

            {/* Editing Canvas Layer */}
            <div 
              ref={canvasRef}
              className="absolute inset-0 z-10"
              style={{ width: layout.width, height: layout.height }}
              onPointerDown={(e) => { if(e.target === e.currentTarget) setSelectedFieldId(null); }}
            >
              {fields.filter(f => (f.side || 'front') === activeSide).map(field => (
                <div
                  key={field.id}
                  onPointerDown={(e) => handlePointerDown(e, field)}
                  onDoubleClick={(e) => { e.stopPropagation(); if (field.type === 'static_text' || field.type === 'text') setEditingTextId(field.id); }}
                  className={`absolute flex items-center ${selectedFieldId === field.id ? 'border border-[#00d084] z-40' : 'border border-transparent hover:border-slate-300'}`}
                  style={{
                    left: field.x, top: field.y, width: field.width, height: field.height,
                    cursor: draggingField === field.id ? 'grabbing' : 'grab',
                    zIndex: field.zIndex || 10
                  }}
                >
                  {/* Field content mock rendering */}
                  {editingTextId === field.id && (field.type === 'static_text' || field.type === 'text') ? (
                    field.language === 'mr' ? (
                      <ReactTransliterate
                        value={field.textValue || field.label}
                        onChangeText={(text) => field.type === 'static_text' ? setFields(fields.map(f => f.id === field.id ? { ...f, textValue: text } : f)) : null}
                        onBlur={() => setEditingTextId(null)}
                        lang="mr"
                        containerClassName="w-full h-full"
                        renderComponent={(props) => (
                          <textarea
                            {...props}
                            autoFocus
                            onPointerDown={e => e.stopPropagation()}
                            className="w-full h-full px-1 bg-white/90 outline-none resize-none break-words"
                            style={{ fontSize: field.fontSize, fontWeight: field.fontWeight, fontFamily: field.fontFamily || 'inherit', fontStyle: field.fontStyle || 'normal', textDecoration: field.textDecoration || 'none', color: field.color, textAlign: field.textAlign, lineHeight: field.type === 'static_text' ? `${field.fontSize * 1.2}px` : `${field.height}px` }}
                          />
                        )}
                      />
                    ) : (
                      <textarea
                        autoFocus
                        value={field.textValue || field.label}
                        onChange={(e) => field.type === 'static_text' ? setFields(fields.map(f => f.id === field.id ? { ...f, textValue: e.target.value } : f)) : null}
                        onBlur={() => setEditingTextId(null)}
                        onPointerDown={e => e.stopPropagation()}
                        className="w-full h-full px-1 bg-white/90 outline-none resize-none break-words"
                        style={{ fontSize: field.fontSize, fontWeight: field.fontWeight, fontFamily: field.fontFamily || 'inherit', fontStyle: field.fontStyle || 'normal', textDecoration: field.textDecoration || 'none', color: field.color, textAlign: field.textAlign, lineHeight: field.type === 'static_text' ? `${field.fontSize * 1.2}px` : `${field.height}px` }}
                      />
                    )
                  ) : field.type === 'text' ? (
                    <div className="w-full h-full truncate px-1 pointer-events-none" style={{ fontSize: field.fontSize, fontWeight: field.fontWeight, fontFamily: field.fontFamily || 'inherit', fontStyle: field.fontStyle || 'normal', textDecoration: field.textDecoration || 'none', color: field.color, textAlign: field.textAlign, lineHeight: `${field.height}px` }}>
                      {field.label}
                    </div>
                  ) : field.type === 'static_text' ? (
                    <div className="w-full h-full px-1 pointer-events-none break-words" style={{ fontSize: field.fontSize, fontWeight: field.fontWeight, fontFamily: field.fontFamily || 'inherit', fontStyle: field.fontStyle || 'normal', textDecoration: field.textDecoration || 'none', color: field.color, textAlign: field.textAlign, lineHeight: `${field.fontSize * 1.2}px` }}>
                      {field.textValue || 'Double click to edit'}
                    </div>
                  ) : field.type === 'shape' ? (
                    field.shapeType === 'triangle' ? (
                      <div className="w-full h-full pointer-events-none" style={{
                        width: 0, height: 0,
                        borderLeft: `${field.width / 2}px solid transparent`,
                        borderRight: `${field.width / 2}px solid transparent`,
                        borderBottom: `${field.height}px solid ${field.color}`
                      }}></div>
                    ) : field.shapeType === 'line' ? (
                      <div className="w-full h-full pointer-events-none" style={{ background: field.color, borderRadius: '2px' }}></div>
                    ) : (
                      <div className="w-full h-full pointer-events-none" style={{ background: field.color, borderRadius: field.shapeType === 'circle' ? '50%' : '0%' }}></div>
                    )
                  ) : field.type === 'static_image' ? (
                    <img src={field.src} className="w-full h-full object-cover pointer-events-none" style={{ borderRadius: field.shapeType === 'circle' ? '50%' : '0%' }} alt="Custom" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 bg-slate-200/50 pointer-events-none overflow-hidden" style={{ borderRadius: field.shapeType === 'circle' ? '50%' : '0%' }}>
                      <ImageIcon size={24} />
                      <span className="text-[10px] mt-1 font-medium bg-white/80 px-1 rounded">{field.label}</span>
                    </div>
                  )}
                  
                  {/* Canva-style Resize Handles */}
                  {selectedFieldId === field.id && (
                    <>
                      {/* Corners */}
                      <div className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-white border border-[#00d084] rounded-full cursor-nwse-resize" onPointerDown={(e) => handlePointerDownHandle(e, 'nw', field)} />
                      <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-white border border-[#00d084] rounded-full cursor-nesw-resize" onPointerDown={(e) => handlePointerDownHandle(e, 'ne', field)} />
                      <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-white border border-[#00d084] rounded-full cursor-nesw-resize" onPointerDown={(e) => handlePointerDownHandle(e, 'sw', field)} />
                      <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-white border border-[#00d084] rounded-full cursor-nwse-resize" onPointerDown={(e) => handlePointerDownHandle(e, 'se', field)} />
                      
                      {/* Edges */}
                      <div className="absolute top-1/2 -left-1.5 w-3 h-3 -translate-y-1/2 bg-white border border-[#00d084] rounded-full cursor-ew-resize" onPointerDown={(e) => handlePointerDownHandle(e, 'w', field)} />
                      <div className="absolute top-1/2 -right-1.5 w-3 h-3 -translate-y-1/2 bg-white border border-[#00d084] rounded-full cursor-ew-resize" onPointerDown={(e) => handlePointerDownHandle(e, 'e', field)} />
                      <div className="absolute -top-1.5 left-1/2 w-3 h-3 -translate-x-1/2 bg-white border border-[#00d084] rounded-full cursor-ns-resize" onPointerDown={(e) => handlePointerDownHandle(e, 'n', field)} />
                      <div className="absolute -bottom-1.5 left-1/2 w-3 h-3 -translate-x-1/2 bg-white border border-[#00d084] rounded-full cursor-ns-resize" onPointerDown={(e) => handlePointerDownHandle(e, 's', field)} />

                      {/* Trash */}
                      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-white text-red-500 p-1.5 rounded-full shadow-lg border border-slate-100 cursor-pointer hover:bg-red-50 hover:scale-110 transition-transform" onClick={(e) => { e.stopPropagation(); removeField(field.id); }}>
                        <Trash2 size={12} />
                      </div>
                      {/* Duplicate */}
                      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 ml-6 bg-white text-[#c9a84c] p-1.5 rounded-full shadow-lg border border-slate-100 cursor-pointer hover:bg-slate-50 hover:scale-110 transition-transform" onClick={(e) => { e.stopPropagation(); duplicateField(); }}>
                        <Copy size={12} />
                      </div>
                    </>
                  )}
                </div>
              ))}
              
              {/* Snapping Guides */}
              {snapGuides.map((guide, i) => (
                <div key={`guide-${i}`} className={`absolute bg-red-500 pointer-events-none z-50 opacity-60 ${guide.type === 'v' ? 'w-[1px] h-full top-0' : 'h-[1px] w-full left-0'}`} style={{ left: guide.type === 'v' ? guide.pos : 0, top: guide.type === 'h' ? guide.pos : 0 }} />
              ))}
            </div>
          </div>
          </div>
        </div>

        {/* Right Sidebar - Properties */}
        <div className="w-72 bg-white border-l border-slate-200 overflow-y-auto shadow-sm z-10">
          {selectedField ? (
            <div className="p-5 animate-fade-in">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-[#c9a84c]/10 flex items-center justify-center text-[#c9a84c]">
                  {selectedField.type === 'text' ? <Type size={16} /> : <ImageIcon size={16} />}
                </div>
                <div>
                  <h3 className="font-bold text-[#1e2a4a] text-sm">{selectedField.label}</h3>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider">{selectedField.type} Field</p>
                </div>
              </div>

              <div className="space-y-5">
                {/* Dimensions */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Width (px)</label>
                    <input type="number" value={selectedField.width} onChange={(e) => updateSelectedField({ width: parseInt(e.target.value) || 0 })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-[#1e2a4a] focus:outline-none" />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Height (px)</label>
                    <input type="number" value={selectedField.height} onChange={(e) => updateSelectedField({ height: parseInt(e.target.value) || 0 })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-[#1e2a4a] focus:outline-none" />
                  </div>
                </div>

                {/* Text Properties */}
                {(selectedField.type === 'text' || selectedField.type === 'static_text') && (
                  <>
                    {selectedField.type === 'static_text' && (
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Text Content</label>
                        {selectedField.language === 'mr' ? (
                          <ReactTransliterate
                            value={selectedField.textValue || ''}
                            onChangeText={(text) => updateSelectedField({ textValue: text })}
                            lang="mr"
                            containerClassName="w-full"
                            renderComponent={(props) => <textarea {...props} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-[#1e2a4a] focus:outline-none" rows={3} />}
                          />
                        ) : (
                          <textarea value={selectedField.textValue || ''} onChange={(e) => updateSelectedField({ textValue: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-[#1e2a4a] focus:outline-none" rows={3} />
                        )}
                      </div>
                    )}
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Language</label>
                      <select value={selectedField.language || 'en'} onChange={async (e) => {
                        const newLang = e.target.value;
                        if (newLang === 'mr') {
                          try {
                            const textToTranslate = selectedField.type === 'static_text' ? selectedField.textValue : selectedField.label;
                            if (textToTranslate) {
                              const words = textToTranslate.split(/\s+/);
                              const transliteratedWords = await Promise.all(words.map(async (word) => {
                                if (!word.trim()) return word;
                                try {
                                  const res = await fetch(`https://inputtools.google.com/request?text=${encodeURIComponent(word)}&itc=mr-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8`);
                                  const data = await res.json();
                                  if (data[0] === 'SUCCESS') return data[1][0][1][0];
                                } catch (err) {}
                                return word;
                              }));
                              const transliteratedText = transliteratedWords.join(' ');
                              
                              if (selectedField.type === 'static_text') {
                                updateSelectedField({ language: newLang, textValue: transliteratedText });
                              } else {
                                updateSelectedField({ language: newLang, label: transliteratedText });
                              }
                              return;
                            }
                          } catch(err) { console.error('Transliteration failed', err); }
                        } else if (newLang === 'en') {
                          try {
                            const textToTranslate = selectedField.type === 'static_text' ? selectedField.textValue : selectedField.label;
                            if (textToTranslate) {
                              const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=mr&tl=en&dt=t&q=${encodeURIComponent(textToTranslate)}`);
                              const data = await res.json();
                              const translatedText = data[0].map(x => x[0]).join('');
                              if (selectedField.type === 'static_text') {
                                updateSelectedField({ language: newLang, textValue: translatedText });
                              } else {
                                updateSelectedField({ language: newLang, label: translatedText });
                              }
                              return;
                            }
                          } catch(err) { console.error('Translation back to English failed', err); }
                        }
                        updateSelectedField({ language: newLang });
                      }} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-[#1e2a4a] focus:outline-none bg-white">
                        <option value="en">English</option>
                        <option value="mr">Marathi</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Font Size (px)</label>
                        <input type="number" value={selectedField.fontSize} onChange={(e) => updateSelectedField({ fontSize: parseInt(e.target.value) || 12 })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-[#1e2a4a] focus:outline-none" />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Color</label>
                        <div className="flex items-center gap-2">
                          <input type="color" value={selectedField.color} onChange={(e) => updateSelectedField({ color: e.target.value })} className="w-8 h-8 rounded border-0 p-0 cursor-pointer" />
                          <input type="text" value={selectedField.color} onChange={(e) => updateSelectedField({ color: e.target.value })} className="flex-1 w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs uppercase font-mono" />
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Font Weight</label>
                      <select value={selectedField.fontWeight} onChange={(e) => updateSelectedField({ fontWeight: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-[#1e2a4a] focus:outline-none bg-white">
                        <option value="normal">Normal</option>
                        <option value="500">Medium</option>
                        <option value="600">Semibold</option>
                        <option value="bold">Bold</option>
                        <option value="800">Extra Bold</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Text Alignment</label>
                      <div className="flex bg-slate-100 rounded-lg p-1">
                        {['left', 'center', 'right'].map(align => (
                          <button key={align} onClick={() => updateSelectedField({ textAlign: align })} className={`flex-1 text-xs py-1.5 rounded-md font-medium capitalize transition-colors ${selectedField.textAlign === align ? 'bg-white shadow-sm text-[#1e2a4a]' : 'text-slate-500 hover:text-slate-700'}`}>
                            {align}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* Image properties */}
                {(selectedField.type === 'image' || selectedField.type === 'static_image') && (
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Shape</label>
                    <div className="flex bg-slate-100 rounded-lg p-1">
                      <button onClick={() => updateSelectedField({ shapeType: 'square' })} className={`flex-1 text-xs py-1.5 rounded-md font-medium transition-colors ${selectedField.shapeType !== 'circle' ? 'bg-white shadow-sm text-[#1e2a4a]' : 'text-slate-500 hover:text-slate-700'}`}>
                        Square
                      </button>
                      <button onClick={() => updateSelectedField({ shapeType: 'circle' })} className={`flex-1 text-xs py-1.5 rounded-md font-medium transition-colors ${selectedField.shapeType === 'circle' ? 'bg-white shadow-sm text-[#1e2a4a]' : 'text-slate-500 hover:text-slate-700'}`}>
                        Circle
                      </button>
                    </div>
                  </div>
                )}

                {/* Shape Properties */}
                {selectedField.type === 'shape' && (
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Shape Color</label>
                    <div className="flex items-center gap-2">
                      <input type="color" value={selectedField.color || '#e2e8f0'} onChange={(e) => updateSelectedField({ color: e.target.value })} className="w-8 h-8 rounded border-0 p-0 cursor-pointer" />
                      <input type="text" value={selectedField.color || '#e2e8f0'} onChange={(e) => updateSelectedField({ color: e.target.value })} className="flex-1 w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs uppercase font-mono" />
                    </div>
                  </div>
                )}

                {/* Layering Controls */}
                <div className="pt-4 border-t border-slate-100">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                    <Layers size={10} /> Layering Order
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => updateSelectedField({ zIndex: (selectedField.zIndex || 10) + 1 })}
                      className="flex items-center justify-center gap-2 py-2 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                      title="Move Up"
                    >
                      <ChevronUp size={14} /> Move Up
                    </button>
                    <button 
                      onClick={() => updateSelectedField({ zIndex: Math.max(1, (selectedField.zIndex || 10) - 1) })}
                      className="flex items-center justify-center gap-2 py-2 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                      title="Move Down"
                    >
                      <ChevronDown size={14} /> Move Down
                    </button>
                    <button 
                      onClick={bringToFront}
                      className="flex items-center justify-center gap-2 py-2 bg-[#1e2a4a] border border-[#1e2a4a] rounded-lg text-[11px] font-bold text-white hover:bg-[#15203b] transition-colors"
                      title="Bring to Absolute Front"
                    >
                      <ArrowUp size={14} /> To Front
                    </button>
                    <button 
                      onClick={sendToBack}
                      className="flex items-center justify-center gap-2 py-2 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                      title="Send to Absolute Back"
                    >
                      <ArrowDown size={14} /> To Back
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-6 text-center">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                <Move size={24} className="text-slate-300" />
              </div>
              <p className="text-sm font-bold text-slate-400">No field selected</p>
              <p className="text-xs text-slate-400 mt-1">Click on a field in the canvas to edit its properties.</p>
            </div>
          )}
        </div>
      </div>

      {showCustomFieldModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl overflow-hidden animate-fade-up">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-[#1e2a4a]">Add Custom Field</h3>
              <button onClick={() => setShowCustomFieldModal(false)} className="text-slate-400 hover:text-[#1e2a4a]"><X size={18}/></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">Field Name (Label)</label>
                <input value={customFieldConfig.label} onChange={e => setCustomFieldConfig({...customFieldConfig, label: e.target.value})} placeholder="e.g. Emergency Contact" className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#1e2a4a]" autoFocus />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">Type of Value</label>
                <select value={customFieldConfig.dataType} onChange={e => setCustomFieldConfig({...customFieldConfig, dataType: e.target.value})} className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#1e2a4a] bg-white">
                  <option value="text">Text (String)</option>
                  <option value="number">Number</option>
                  <option value="image">Image (Upload)</option>
                </select>
              </div>
              <button onClick={() => {
                if (!customFieldConfig.label.trim()) return;
                const newFieldId = 'custom_' + Date.now();
                const isImage = customFieldConfig.dataType === 'image';
                setFields([...fields, {
                  id: newFieldId + '_node',
                  fieldId: newFieldId,
                  label: customFieldConfig.label,
                  type: isImage ? 'image' : 'text',
                  dataType: customFieldConfig.dataType,
                  x: 50, y: 50, width: isImage ? 80 : 150, height: isImage ? 80 : 30,
                  fontSize: 14, fontWeight: 'normal', fontFamily: 'inherit', fontStyle: 'normal', color: '#000000', textAlign: 'left', zIndex: 10, side: activeSide
                }]);
                setShowCustomFieldModal(false);
                setCustomFieldConfig({ label: '', dataType: 'text' });
                setSelectedFieldId(newFieldId + '_node');
              }} className="w-full py-2.5 bg-[#1e2a4a] text-white rounded-lg text-sm font-bold mt-2 hover:bg-[#1e2a4a]/90 transition-colors">
                Add Field
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
