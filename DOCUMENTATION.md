# UniqueArt — Student Identity Card System
## Complete Technical Documentation

---

## 1. What is UniqueArt?

UniqueArt is a full-stack web application that allows educational institutions (schools, colleges, universities) to:

- Create unique student registration links per institution
- Collect student data through a public-facing form
- Design custom ID card templates using a drag-and-drop editor
- Preview, print, and download student ID cards as PDF
- Manage all students and institutions from a central admin dashboard

---

## 2. Technology Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 19 | UI framework |
| React Router DOM | 7 | Client-side routing |
| Vite | 8 | Build tool & dev server |
| Tailwind CSS | 3 | Utility-first styling |
| Lucide React | latest | Icons |
| html2canvas | 1.4 | Render DOM to canvas for PDF |
| jsPDF | 4 | Generate downloadable PDF |
| react-transliterate | 1.1 | Marathi language input support |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Node.js | 20+ | Runtime |
| Express.js | 4 | HTTP server & API |
| Mongoose | 8 | MongoDB ODM |
| bcryptjs | 3 | Password hashing |
| jsonwebtoken | 9 | JWT authentication |
| dotenv | 16 | Environment variable management |
| cors | 2 | Cross-origin resource sharing |

### Database
| Technology | Purpose |
|---|---|
| MongoDB Atlas | Cloud-hosted NoSQL database |

---

## 3. Project Structure

```
StudentId6/
├── package.json                        ← Root scripts (install, build, start)
├── README.md
│
├── Id_card_project_backend/            ← Node.js / Express API
│   ├── server.js                       ← App entry point
│   ├── seed.js                         ← DB seeder (demo data)
│   ├── .env                            ← Environment variables
│   ├── models/
│   │   ├── Admin.js                    ← Admin schema
│   │   ├── Organization.js             ← Institution schema
│   │   └── Student.js                  ← Student schema
│   ├── controllers/
│   │   ├── authController.js           ← Login / Register
│   │   ├── orgController.js            ← Institution CRUD
│   │   └── studentController.js        ← Student CRUD
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── orgRoutes.js
│   │   └── studentRoutes.js
│   └── middleware/
│       ├── authMiddleware.js           ← JWT protect middleware
│       └── errorMiddleware.js          ← Global error handler
│
└── Id_card_project-frontend/           ← React SPA
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx                     ← Routes definition
        ├── components/
        │   ├── AdminLayout.jsx         ← Protected layout wrapper
        │   ├── Sidebar.jsx             ← Navigation sidebar
        │   ├── IDCard.jsx              ← Preset template card renderer
        │   └── CustomIDCard.jsx        ← Custom drag-drop card renderer
        ├── pages/
        │   ├── Login.jsx
        │   ├── Signup.jsx
        │   ├── Dashboard.jsx           ← Student management table
        │   ├── Organizations.jsx       ← Institution management
        │   ├── StudentForm.jsx         ← Public student registration form
        │   ├── TemplateEditor.jsx      ← Drag-drop ID card designer
        │   ├── IDCardsPage.jsx         ← Bulk print page
        │   ├── GenerateLinks.jsx
        │   ├── BulkUpload.jsx
        │   ├── Settings.jsx
        │   └── UserRoles.jsx
        └── utils/
            ├── api.js                  ← Fetch wrapper (GET/POST/PATCH/DELETE)
            ├── storage.js              ← All API call functions + session mgmt
            └── presets.js              ← ID card layout presets
```

---

## 4. Database Design

### Collection: `admins`
```json
{
  "_id": "ObjectId",
  "name": "String (required)",
  "email": "String (required, unique)",
  "password": "String (bcrypt hashed)",
  "organization": "String (required)",
  "createdAt": "Date"
}
```

### Collection: `organizations`
```json
{
  "_id": "ObjectId",
  "name": "String (required)",
  "shortCode": "String",
  "type": "school | college | university | institute",
  "address": "String",
  "template": "String (preset template key)",
  "academicYear": "String",
  "token": "String (unique, random 16 hex chars)",
  "createdBy": "ObjectId → Admin",
  "studentCount": "Number (default 0)",
  "nextIdSequence": "Number (auto-increment for ID generation)",
  "customTemplate": "Mixed (JSON — drag-drop template data)",
  "createdAt": "Date"
}
```

### Collection: `students`
```json
{
  "_id": "ObjectId",
  "studentName": "String (required)",
  "photo": "String (Base64 image)",
  "idNumber": "String (unique, auto-generated e.g. SPR-001)",
  "rollNo": "String",
  "schoolCollegeName": "String",
  "className": "String",
  "division": "String",
  "contactNo": "String",
  "parentContactNo": "String",
  "email": "String",
  "bloodGroup": "String",
  "address": "String",
  "academicYear": "String",
  "orgId": "ObjectId → Organization",
  "snapshotTemplate": "Object (copy of template at registration time)",
  "status": "active | pending",
  "submittedAt": "Date"
}
```

> `strict: false` is set on Student schema — allows storing custom fields added via the template editor without predefining them.

---

## 5. API Endpoints

### Auth Routes — `/api/auth`
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | ❌ Public | Register new admin |
| POST | `/api/auth/login` | ❌ Public | Login, returns JWT token |
| GET | `/api/auth/me` | ✅ JWT | Get current admin info |

### Organization Routes — `/api/orgs`
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/orgs` | ✅ JWT | Get all orgs for logged-in admin |
| GET | `/api/orgs/:id` | ✅ JWT | Get single org by ID |
| GET | `/api/orgs/token/:token` | ❌ Public | Get org by registration token |
| POST | `/api/orgs` | ✅ JWT | Create new institution |
| DELETE | `/api/orgs/:id` | ✅ JWT | Delete institution |
| PATCH | `/api/orgs/:id/template` | ✅ JWT | Update preset template |
| PATCH | `/api/orgs/:id/custom-template` | ✅ JWT | Save drag-drop template JSON |

### Student Routes — `/api/students`
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/students` | ✅ JWT | Get all students (with filters) |
| POST | `/api/students` | ❌ Public | Submit student registration form |
| PATCH | `/api/students/:id` | ✅ JWT | Update student details |
| PATCH | `/api/students/:id/status` | ✅ JWT | Update student status only |
| DELETE | `/api/students/:id` | ✅ JWT | Delete student |

---

## 6. Authentication Flow

```
1. Admin submits login form (email + password)
2. Backend checks email exists in DB
3. bcrypt.compare() verifies password hash
4. If valid → JWT token generated (expires in 30 days)
5. Token stored in localStorage as 'uniqueart_session'
6. All protected API calls send token in Authorization header:
   Authorization: Bearer <token>
7. authMiddleware.js decodes token and attaches admin to req.admin
8. On logout → localStorage cleared, redirect to /admin/login
```

---

## 7. Application Workflow

### Admin Workflow
```
1. Admin registers at /admin/signup
2. Admin logs in at /admin/login
3. Admin creates an Institution (Organization) from dashboard
4. System generates a unique token → registration URL:
   https://yourdomain.com/form/<token>
5. Admin shares this URL with students (WhatsApp, email, print)
6. Admin can design a custom ID card template via Template Editor
7. Admin views registered students in Dashboard
8. Admin can print/download ID cards individually or in bulk
```

### Student Workflow
```
1. Student opens registration URL /form/<token>
2. App fetches institution data using token (public API)
3. Student fills multi-step form:
   Step 1 → Personal Info (name, photo, contact, blood group, address)
   Step 2 → Academic Details (class, division, roll no)
   Step 3 → Preview ID card + Submit
4. On submit → student data saved to DB
5. Auto-generated ID number assigned (e.g. SPR-001)
6. Snapshot of current template saved with student record
7. Student sees their completed ID card on screen
```

### Template Editor Workflow
```
1. Admin goes to Institutions → Edit ID Template
2. Template Editor opens (Canva-like drag-drop interface)
3. Admin can:
   - Choose portrait / landscape orientation
   - Set 1-side or 2-side card
   - Apply layout presets
   - Set background color or gradient
   - Add dynamic fields (Student Name, Photo, Class, etc.)
   - Add static text, shapes (rect, circle, triangle, line)
   - Upload static images / logos
   - Drag, resize, layer elements
   - Style text (font, size, weight, color, alignment)
4. Admin clicks Save Template
5. Template JSON saved to organization.customTemplate in DB
6. All new student registrations use this template
7. Existing students retain their snapshotTemplate
```

---

## 8. ID Card System

### Preset Templates (IDCard.jsx)
5 built-in themes available:
| Key | Name |
|---|---|
| `classic` | Classic Blue |
| `modern` | Modern Dark |
| `emerald` | Emerald Pro |
| `crimson` | Crimson Elite |
| `minimal` | Slate Minimal |

Each template has:
- Front side: header, photo, name, ID number, class/roll details
- Back side: magnetic stripe, signature area, address, QR placeholder, contacts

### Custom Template (CustomIDCard.jsx)
- Fully JSON-driven — stored in MongoDB as `organization.customTemplate`
- Supports: text fields, static text, images, shapes, QR placeholder
- Fields have: x, y, width, height, fontSize, color, fontWeight, zIndex, side
- Rendered by mapping fields array and positioning absolutely on a scaled canvas
- `snapshotTemplate` on each student freezes their card design permanently

### PDF Download
```
1. html2canvas renders the hidden off-screen card DOM to a canvas
2. Canvas converted to base64 PNG
3. jsPDF creates a PDF sized exactly to the card dimensions
4. Both front and back sides rendered side-by-side
5. File saved via browser's showSaveFilePicker API or fallback download
```

---

## 9. Security

| Feature | Implementation |
|---|---|
| Password hashing | bcryptjs with salt rounds = 10 |
| Authentication | JWT (jsonwebtoken), 30-day expiry |
| Protected routes | `protect` middleware on all admin endpoints |
| Public endpoints | Student form POST, org token GET (by design) |
| CORS | Configurable via `CORS_ORIGIN` env variable |
| Input validation | Duplicate roll no, duplicate contact check on student create |
| Error handling | Global errorMiddleware, stack trace hidden in production |

---

## 10. Environment Variables

### Backend (`Id_card_project_backend/.env`)
```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/uniqueart_db
JWT_SECRET=your_long_random_secret_min_32_chars
NODE_ENV=production
CORS_ORIGIN=https://yourdomain.com
```

### Frontend (`Id_card_project-frontend/.env`)
```env
# Only needed when frontend and backend are on different domains
VITE_API_URL=https://your-backend-domain.com/api
```

> If frontend is served from the same origin as backend (recommended), `VITE_API_URL` is not needed. The app defaults to `/api` (relative path).

---

## 11. Deployment Architecture

### Single Server (Recommended)
```
Browser
  └── HTTPS Request
        └── Server (Render / VPS / Railway)
              ├── Express serves React build (static files)
              └── Express handles /api/* routes
                    └── MongoDB Atlas (external cloud DB)
```

### Separate Deployment
```
Browser
  ├── Frontend (Vercel) → serves React build
  └── Backend API (Render) → handles /api/*
        └── MongoDB Atlas
```

---

## 12. Local Development Setup

```bash
# 1. Install dependencies
npm run install:all

# 2. Seed demo data (optional)
npm run seed

# 3. Start backend (port 5000)
npm run dev:backend

# 4. Start frontend (port 5173)
npm run dev:frontend

# Frontend auto-proxies /api → http://localhost:5000
```

---

## 13. Production Build & Start

```bash
# Build React frontend
npm run build

# Start backend (serves API + frontend static files)
NODE_ENV=production npm start
```

---

## 14. Key Design Decisions

| Decision | Reason |
|---|---|
| `strict: false` on Student model | Allows custom fields from template editor without schema changes |
| `snapshotTemplate` on each student | Preserves the ID card design at time of registration forever |
| Token-based registration URLs | No login required for students, each institution has isolated URL |
| Base64 photo storage in MongoDB | Simplifies deployment (no S3/file server needed) |
| JWT in localStorage | Simple implementation for admin-only SPA |
| Frontend served by backend in production | Single deployment, no CORS needed, simpler setup |
| `nextIdSequence` atomic increment | Prevents duplicate ID numbers under concurrent registrations |

---

## 15. Known Limitations

| Limitation | Impact |
|---|---|
| Photos stored as Base64 in MongoDB | Large photos increase document size; consider S3 for scale |
| No email verification on signup | Any person can create an admin account |
| No password reset feature | Admin must contact DB admin to reset password |
| QR code is placeholder SVG | Not scannable; real QR generation not yet implemented |
| No link expiry enforcement | Token expiry date stored but not checked on student form |
