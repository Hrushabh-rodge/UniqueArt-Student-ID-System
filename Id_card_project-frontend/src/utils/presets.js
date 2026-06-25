export const ID_PRESETS = [
  {
    id: 'modern_wave',
    name: 'Modern Wave',
    layout: { orientation: 'portrait', width: 340, height: 540, bgColor: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)' },
    fields: [
      { id: 'shape_1', fieldId: 'shape', label: 'Circle', type: 'shape', shapeType: 'circle', x: -50, y: -50, width: 200, height: 200, color: 'rgba(255,255,255,0.1)', zIndex: 1 },
      { id: 'shape_2', fieldId: 'shape', label: 'Circle', type: 'shape', shapeType: 'circle', x: 250, y: 400, width: 150, height: 150, color: 'rgba(255,255,255,0.1)', zIndex: 1 },
      { id: 'text_header', fieldId: 'static_text', label: 'Custom Text', type: 'static_text', textValue: 'INTERNATIONAL ACADEMY', x: 20, y: 30, width: 300, height: 40, fontSize: 16, fontWeight: '800', fontFamily: "'Arial', sans-serif", color: '#ffffff', textAlign: 'center', zIndex: 5 },
      { id: 'photo_1', fieldId: 'photo', label: 'Student Photo', type: 'image', shapeType: 'circle', x: 100, y: 90, width: 140, height: 140, zIndex: 5 },
      { id: 'f_name', fieldId: 'studentName', label: 'Student Name', type: 'text', x: 20, y: 250, width: 300, height: 30, fontSize: 22, fontWeight: 'bold', fontFamily: "'Arial', sans-serif", color: '#ffffff', textAlign: 'center', zIndex: 5 },
      { id: 'f_class', fieldId: 'className', label: 'Class', type: 'text', x: 70, y: 300, width: 200, height: 25, fontSize: 14, fontWeight: 'normal', color: '#e2e8f0', textAlign: 'center', zIndex: 5 },
      { id: 'f_roll', fieldId: 'rollNo', label: 'Roll Number', type: 'text', x: 70, y: 330, width: 200, height: 25, fontSize: 14, fontWeight: 'normal', color: '#e2e8f0', textAlign: 'center', zIndex: 5 },
      { id: 'f_bg', fieldId: 'bloodGroup', label: 'Blood Group', type: 'text', x: 70, y: 360, width: 200, height: 25, fontSize: 14, fontWeight: 'normal', color: '#e2e8f0', textAlign: 'center', zIndex: 5 },
      { id: 'qr_1', fieldId: 'qrCode', label: 'QR Code', type: 'image', x: 130, y: 430, width: 80, height: 80, zIndex: 5 },
    ]
  },
  {
    id: 'classic_corp',
    name: 'Classic Corporate',
    layout: { orientation: 'portrait', width: 340, height: 540, bgColor: '#ffffff' },
    fields: [
      { id: 'shape_top', fieldId: 'shape', label: 'Rectangle', type: 'shape', shapeType: 'rectangle', x: 0, y: 0, width: 340, height: 100, color: '#0f172a', zIndex: 1 },
      { id: 'shape_bot', fieldId: 'shape', label: 'Rectangle', type: 'shape', shapeType: 'rectangle', x: 0, y: 520, width: 340, height: 20, color: '#c9a84c', zIndex: 1 },
      { id: 'text_header', fieldId: 'static_text', label: 'Custom Text', type: 'static_text', textValue: 'GLOBAL ENTERPRISE', x: 20, y: 35, width: 300, height: 30, fontSize: 18, fontWeight: 'bold', fontFamily: "'Times New Roman', serif", color: '#ffffff', textAlign: 'center', zIndex: 5 },
      { id: 'photo_1', fieldId: 'photo', label: 'Student Photo', type: 'image', shapeType: 'square', x: 100, y: 120, width: 140, height: 160, zIndex: 5 },
      { id: 'f_name', fieldId: 'studentName', label: 'Student Name', type: 'text', x: 20, y: 300, width: 300, height: 30, fontSize: 20, fontWeight: 'bold', fontFamily: "'Arial', sans-serif", color: '#0f172a', textAlign: 'center', zIndex: 5 },
      { id: 'text_id', fieldId: 'static_text', label: 'Custom Text', type: 'static_text', textValue: 'ID No:', x: 50, y: 350, width: 80, height: 25, fontSize: 14, fontWeight: 'bold', color: '#64748b', textAlign: 'left', zIndex: 5 },
      { id: 'f_roll', fieldId: 'rollNo', label: 'Roll Number', type: 'text', x: 130, y: 350, width: 160, height: 25, fontSize: 14, fontWeight: 'normal', color: '#0f172a', textAlign: 'left', zIndex: 5 },
      { id: 'text_bg', fieldId: 'static_text', label: 'Custom Text', type: 'static_text', textValue: 'Blood:', x: 50, y: 380, width: 80, height: 25, fontSize: 14, fontWeight: 'bold', color: '#64748b', textAlign: 'left', zIndex: 5 },
      { id: 'f_bg', fieldId: 'bloodGroup', label: 'Blood Group', type: 'text', x: 130, y: 380, width: 160, height: 25, fontSize: 14, fontWeight: 'normal', color: '#0f172a', textAlign: 'left', zIndex: 5 },
      { id: 'text_c', fieldId: 'static_text', label: 'Custom Text', type: 'static_text', textValue: 'Contact:', x: 50, y: 410, width: 80, height: 25, fontSize: 14, fontWeight: 'bold', color: '#64748b', textAlign: 'left', zIndex: 5 },
      { id: 'f_c', fieldId: 'contactNo', label: 'Contact No', type: 'text', x: 130, y: 410, width: 160, height: 25, fontSize: 14, fontWeight: 'normal', color: '#0f172a', textAlign: 'left', zIndex: 5 },
      { id: 'qr_1', fieldId: 'qrCode', label: 'QR Code', type: 'image', x: 140, y: 450, width: 60, height: 60, zIndex: 5 },
    ]
  },
  {
    id: 'minimal_light',
    name: 'Minimal Light',
    layout: { orientation: 'portrait', width: 340, height: 540, bgColor: '#f8fafc' },
    fields: [
      { id: 'shape_bg', fieldId: 'shape', label: 'Rectangle', type: 'shape', shapeType: 'rectangle', x: 20, y: 20, width: 300, height: 500, color: '#ffffff', zIndex: 1 },
      { id: 'text_header', fieldId: 'static_text', label: 'Custom Text', type: 'static_text', textValue: 'STUDENT IDENTITY', x: 20, y: 40, width: 300, height: 30, fontSize: 16, fontWeight: '800', fontFamily: "'Arial', sans-serif", color: '#334155', textAlign: 'center', zIndex: 5 },
      { id: 'photo_1', fieldId: 'photo', label: 'Student Photo', type: 'image', shapeType: 'square', x: 100, y: 90, width: 140, height: 140, zIndex: 5 },
      { id: 'f_name', fieldId: 'studentName', label: 'Student Name', type: 'text', x: 20, y: 250, width: 300, height: 30, fontSize: 20, fontWeight: 'bold', fontFamily: "'Arial', sans-serif", color: '#0f172a', textAlign: 'center', zIndex: 5 },
      { id: 'f_class', fieldId: 'className', label: 'Class', type: 'text', x: 20, y: 290, width: 300, height: 25, fontSize: 14, fontWeight: 'normal', color: '#64748b', textAlign: 'center', zIndex: 5 },
      { id: 'f_roll', fieldId: 'rollNo', label: 'Roll Number', type: 'text', x: 20, y: 320, width: 300, height: 25, fontSize: 14, fontWeight: 'normal', color: '#64748b', textAlign: 'center', zIndex: 5 },
      { id: 'qr_1', fieldId: 'qrCode', label: 'QR Code', type: 'image', x: 120, y: 380, width: 100, height: 100, zIndex: 5 },
    ]
  },
  {
    id: 'primary_school',
    name: 'Primary School Colorful',
    layout: { orientation: 'portrait', width: 340, height: 540, bgColor: '#fef08a' },
    fields: [
      { id: 'shape_1', fieldId: 'shape', label: 'Circle', type: 'shape', shapeType: 'circle', x: -30, y: -30, width: 150, height: 150, color: '#f472b6', zIndex: 1 },
      { id: 'shape_2', fieldId: 'shape', label: 'Circle', type: 'shape', shapeType: 'circle', x: 220, y: -20, width: 150, height: 150, color: '#60a5fa', zIndex: 1 },
      { id: 'text_header', fieldId: 'static_text', label: 'Custom Text', type: 'static_text', textValue: 'SUNSHINE ACADEMY', x: 20, y: 50, width: 300, height: 30, fontSize: 20, fontWeight: '900', fontFamily: "'Arial', sans-serif", color: '#1e3a8a', textAlign: 'center', zIndex: 5 },
      { id: 'photo_1', fieldId: 'photo', label: 'Student Photo', type: 'image', shapeType: 'circle', x: 85, y: 110, width: 170, height: 170, zIndex: 5 },
      { id: 'f_name', fieldId: 'studentName', label: 'Student Name', type: 'text', x: 20, y: 300, width: 300, height: 30, fontSize: 24, fontWeight: 'bold', fontFamily: "'Arial', sans-serif", color: '#111827', textAlign: 'center', zIndex: 5 },
      { id: 'f_class', fieldId: 'className', label: 'Class', type: 'text', x: 20, y: 340, width: 300, height: 25, fontSize: 16, fontWeight: 'bold', color: '#dc2626', textAlign: 'center', zIndex: 5 },
      { id: 'f_bg', fieldId: 'bloodGroup', label: 'Blood Group', type: 'text', x: 20, y: 370, width: 300, height: 25, fontSize: 14, fontWeight: 'bold', color: '#047857', textAlign: 'center', zIndex: 5 },
      { id: 'qr_1', fieldId: 'qrCode', label: 'QR Code', type: 'image', x: 130, y: 420, width: 80, height: 80, zIndex: 5 },
    ]
  },
  {
    id: 'elegant_dark',
    name: 'Elegant Dark',
    layout: { orientation: 'portrait', width: 340, height: 540, bgColor: '#0f172a' },
    fields: [
      { id: 'shape_gold', fieldId: 'shape', label: 'Rectangle', type: 'shape', shapeType: 'rectangle', x: 10, y: 10, width: 320, height: 520, color: 'transparent', zIndex: 1 },
      { id: 'text_header', fieldId: 'static_text', label: 'Custom Text', type: 'static_text', textValue: 'ELITE INSTITUTE', x: 20, y: 40, width: 300, height: 30, fontSize: 22, fontWeight: 'bold', fontFamily: "'Playfair Display', serif", color: '#c9a84c', textAlign: 'center', zIndex: 5 },
      { id: 'photo_1', fieldId: 'photo', label: 'Student Photo', type: 'image', shapeType: 'square', x: 100, y: 100, width: 140, height: 160, zIndex: 5 },
      { id: 'f_name', fieldId: 'studentName', label: 'Student Name', type: 'text', x: 20, y: 280, width: 300, height: 30, fontSize: 20, fontWeight: 'bold', fontFamily: "'Arial', sans-serif", color: '#ffffff', textAlign: 'center', zIndex: 5 },
      { id: 'f_roll', fieldId: 'rollNo', label: 'Roll Number', type: 'text', x: 20, y: 320, width: 300, height: 25, fontSize: 14, fontWeight: 'normal', color: '#94a3b8', textAlign: 'center', zIndex: 5 },
      { id: 'f_class', fieldId: 'className', label: 'Class', type: 'text', x: 20, y: 350, width: 300, height: 25, fontSize: 14, fontWeight: 'normal', color: '#94a3b8', textAlign: 'center', zIndex: 5 },
      { id: 'qr_1', fieldId: 'qrCode', label: 'QR Code', type: 'image', x: 120, y: 410, width: 100, height: 100, zIndex: 5 },
    ]
  },
  {
    id: 'landscape_corp',
    name: 'Landscape Corporate',
    layout: { orientation: 'landscape', width: 540, height: 340, bgColor: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)' },
    fields: [
      { id: 'shape_side', fieldId: 'shape', label: 'Rectangle', type: 'shape', shapeType: 'rectangle', x: 0, y: 0, width: 180, height: 340, color: '#0f172a', zIndex: 1 },
      { id: 'photo_1', fieldId: 'photo', label: 'Student Photo', type: 'image', shapeType: 'square', x: 20, y: 50, width: 140, height: 160, zIndex: 5 },
      { id: 'qr_1', fieldId: 'qrCode', label: 'QR Code', type: 'image', x: 50, y: 240, width: 80, height: 80, zIndex: 5 },
      { id: 'text_header', fieldId: 'static_text', label: 'Custom Text', type: 'static_text', textValue: 'TECH INNOVATION INC.', x: 200, y: 40, width: 300, height: 30, fontSize: 20, fontWeight: '900', fontFamily: "'Arial', sans-serif", color: '#ffffff', textAlign: 'left', zIndex: 5 },
      { id: 'f_name', fieldId: 'studentName', label: 'Student Name', type: 'text', x: 200, y: 120, width: 300, height: 30, fontSize: 28, fontWeight: 'bold', fontFamily: "'Arial', sans-serif", color: '#c9a84c', textAlign: 'left', zIndex: 5 },
      { id: 'f_class', fieldId: 'className', label: 'Class', type: 'text', x: 200, y: 160, width: 300, height: 25, fontSize: 16, fontWeight: 'normal', color: '#e2e8f0', textAlign: 'left', zIndex: 5 },
      { id: 'f_roll', fieldId: 'rollNo', label: 'Roll Number', type: 'text', x: 200, y: 190, width: 300, height: 25, fontSize: 16, fontWeight: 'normal', color: '#94a3b8', textAlign: 'left', zIndex: 5 },
    ]
  },
  {
    id: 'landscape_event',
    name: 'Landscape Event Pass',
    layout: { orientation: 'landscape', width: 540, height: 340, bgColor: '#ef4444' },
    fields: [
      { id: 'shape_bg', fieldId: 'shape', label: 'Rectangle', type: 'shape', shapeType: 'rectangle', x: 0, y: 240, width: 540, height: 100, color: '#7f1d1d', zIndex: 1 },
      { id: 'text_header', fieldId: 'static_text', label: 'Custom Text', type: 'static_text', textValue: 'ALL ACCESS VIP', x: 20, y: 20, width: 500, height: 40, fontSize: 32, fontWeight: '900', fontFamily: "'Arial', sans-serif", color: '#ffffff', textAlign: 'center', zIndex: 5 },
      { id: 'photo_1', fieldId: 'photo', label: 'Student Photo', type: 'image', shapeType: 'circle', x: 60, y: 80, width: 140, height: 140, zIndex: 5 },
      { id: 'f_name', fieldId: 'studentName', label: 'Student Name', type: 'text', x: 230, y: 110, width: 280, height: 40, fontSize: 32, fontWeight: 'bold', fontFamily: "'Arial', sans-serif", color: '#ffffff', textAlign: 'left', zIndex: 5 },
      { id: 'f_class', fieldId: 'className', label: 'Class', type: 'text', x: 230, y: 160, width: 280, height: 30, fontSize: 20, fontWeight: 'bold', color: '#fca5a5', textAlign: 'left', zIndex: 5 },
      { id: 'qr_1', fieldId: 'qrCode', label: 'QR Code', type: 'image', x: 440, y: 250, width: 80, height: 80, zIndex: 5 },
      { id: 'text_footer', fieldId: 'static_text', label: 'Custom Text', type: 'static_text', textValue: 'STAFF PASS', x: 20, y: 270, width: 300, height: 40, fontSize: 24, fontWeight: 'bold', fontFamily: "'Arial', sans-serif", color: '#ffffff', textAlign: 'left', zIndex: 5 },
    ]
  },
  {
    id: 'eco_green',
    name: 'Eco Green Standard',
    layout: { orientation: 'portrait', width: 340, height: 540, bgColor: 'linear-gradient(135deg, #064e3b 0%, #10b981 100%)' },
    fields: [
      { id: 'shape_top', fieldId: 'shape', label: 'Rectangle', type: 'shape', shapeType: 'rectangle', x: 20, y: 20, width: 300, height: 200, color: '#ffffff', zIndex: 1 },
      { id: 'photo_1', fieldId: 'photo', label: 'Student Photo', type: 'image', shapeType: 'square', x: 100, y: 40, width: 140, height: 160, zIndex: 5 },
      { id: 'f_name', fieldId: 'studentName', label: 'Student Name', type: 'text', x: 20, y: 250, width: 300, height: 30, fontSize: 24, fontWeight: 'bold', fontFamily: "'Arial', sans-serif", color: '#ffffff', textAlign: 'center', zIndex: 5 },
      { id: 'f_class', fieldId: 'className', label: 'Class', type: 'text', x: 20, y: 290, width: 300, height: 25, fontSize: 16, fontWeight: 'normal', color: '#d1fae5', textAlign: 'center', zIndex: 5 },
      { id: 'qr_1', fieldId: 'qrCode', label: 'QR Code', type: 'image', x: 130, y: 350, width: 80, height: 80, zIndex: 5 },
      { id: 'text_header', fieldId: 'static_text', label: 'Custom Text', type: 'static_text', textValue: 'WILDLIFE INSTITUTE', x: 20, y: 470, width: 300, height: 30, fontSize: 16, fontWeight: 'bold', fontFamily: "'Arial', sans-serif", color: '#d1fae5', textAlign: 'center', zIndex: 5 },
    ]
  }
];
