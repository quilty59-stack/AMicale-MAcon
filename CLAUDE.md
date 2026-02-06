# CLAUDE.md - AI Assistant Guide

## Project Overview

**Amicale des Sapeurs-Pompiers de Mâcon** - A Progressive Web Application (PWA) for managing a French firefighters' association. Built with React 18 + Vite + Firebase. The entire UI is in **French**.

## Quick Reference

```bash
npm run dev       # Start dev server (localhost:5173)
npm run build     # Production build to dist/
npm run preview   # Preview production build
```

No test runner, linter, or CI/CD pipeline is configured.

## Tech Stack

- **Frontend:** React 18.2 (JSX, functional components, hooks)
- **Build:** Vite 5.0 with `@vitejs/plugin-react`
- **Backend:** Firebase (Auth, Firestore, Storage, Messaging)
- **PWA:** `vite-plugin-pwa` with Workbox caching
- **Routing:** React Router DOM 6
- **State:** React Context API (`AuthContext`); `zustand` is listed but unused
- **Dates:** `date-fns` with French locale (`fr`)
- **Notifications:** `react-toastify`
- **Icons:** `react-icons` (FontAwesome subset: `FaXxx`)

## Project Structure

```
src/
├── components/
│   ├── auth/           # Login.jsx, Signup.jsx
│   └── common/         # Navbar.jsx
├── context/
│   └── AuthContext.jsx  # Auth provider, role helpers, user state
├── pages/
│   ├── Home.jsx         # Dashboard with role-based cards
│   ├── Events.jsx       # Event CRUD (bureau+ can create/edit/delete)
│   ├── Materials.jsx    # Equipment reservation with approval workflow
│   ├── Communication.jsx # News feed with pinned posts
│   └── Admin.jsx        # User and equipment management (admin only)
├── services/
│   └── firebase.js      # Firebase init (Auth, Firestore, Storage, Messaging)
├── styles/
│   └── App.css          # All styles, CSS variables, responsive grids
├── App.jsx              # Router, ProtectedRoute wrapper, ToastContainer
└── main.jsx             # React entry point (StrictMode)
```

## Architecture & Patterns

### Authentication & Roles

Three roles with hierarchy: `user` < `bureau` < `admin`

```jsx
// Role check via AuthContext
const { isAdmin, isBureau, hasRole, userData } = useAuth();
```

- `user` - Regular member. Can view events, reserve materials, read posts.
- `bureau` - Board member. Can create/edit/delete events, manage posts, approve reservations.
- `admin` - Full access. Can manage users, equipment catalog, and everything bureau can do.

### Route Protection

Routes use `<ProtectedRoute>` wrapper in `App.jsx`. Admin routes use `requireAdmin={true}`.

### Firebase Collections

| Collection     | Purpose                        | Key fields                                    |
|---------------|--------------------------------|-----------------------------------------------|
| `users`       | User profiles                  | uid, email, displayName, role, active          |
| `events`      | Events                         | title, category, startDate, endDate, location  |
| `materials`   | Equipment catalog              | name, description, quantity, available          |
| `reservations`| Equipment booking requests     | materialId, userId, status (pending/approved/rejected) |
| `posts`       | Communication feed             | title, content, pinned, createdBy, createdAt   |

### Data Fetching Pattern

All pages follow the same pattern: `useState` + `useEffect` + direct Firestore calls (`getDocs`, `addDoc`, `updateDoc`, `deleteDoc`). No abstraction layer.

```jsx
const [items, setItems] = useState([]);
const [loading, setLoading] = useState(true);

useEffect(() => { loadItems(); }, []);

const loadItems = async () => {
  const snapshot = await getDocs(collection(db, 'collectionName'));
  setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  setLoading(false);
};
```

### Styling Conventions

- Single CSS file: `src/styles/App.css`
- CSS variables for theming (defined in `:root`):
  - `--primary-color: #C00000` (red)
  - `--secondary-color: #2E5090` (blue)
  - `--warning: #FFD700` (gold)
- Utility classes: `container`, `card`, `btn btn-primary`, `grid grid-2`, `grid grid-3`, `flex`, `badge`
- Inline styles used alongside CSS classes in components
- Responsive design with CSS grid (2-3 columns)

### UI Patterns

- **Modals:** Overlay + stopPropagation pattern for create/edit forms
- **Loading:** Spinner div (`<div className="loading"><div className="spinner"></div></div>`)
- **Empty states:** Centered card with emoji + message
- **Toasts:** `toast.success()` / `toast.error()` from react-toastify
- **Icons:** FontAwesome via `react-icons/fa` (e.g., `FaPlus`, `FaEdit`, `FaTrash`)

## Development Guidelines

### Code Style

- Functional components with `export default function ComponentName()`
- React hooks only (`useState`, `useEffect`, `useContext`)
- All user-facing strings in French
- Console errors in French (e.g., `console.error('Erreur lors du chargement...')`)
- Comments in French
- ES modules (`import`/`export`), no CommonJS

### Firebase Config

`src/services/firebase.js` contains placeholder credentials (`VOTRE_API_KEY`). Real credentials must be provided for the app to work. This file should not contain real secrets in source control.

### Adding a New Page

1. Create `src/pages/NewPage.jsx` following existing page patterns
2. Add route in `src/App.jsx` inside `<Routes>`, wrapped with `<ProtectedRoute>`
3. Add navigation link in `src/components/common/Navbar.jsx`
4. If the page needs a Firestore collection, add it and update security rules

### Adding a New Component

Place shared components in `src/components/common/`. Feature-specific components go in a relevant subdirectory under `src/components/`.

## Known Gaps

- **No tests** - No test framework configured
- **No linter/formatter** - No ESLint or Prettier
- **No .gitignore** - Missing standard ignores for `node_modules/`, `dist/`, `.env`
- **No environment variables** - Firebase config is hardcoded (should use `.env` + `import.meta.env`)
- **No CI/CD** - No automated build or deployment pipeline
- **`zustand` unused** - Listed as dependency but not imported anywhere
