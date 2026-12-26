# MentorMap Frontend 🎓

React-based frontend for the MentorMap application connecting students with experienced mentors.

## 🚀 Quick Start

```bash
npm install
npm run dev
```

Visit `http://localhost:5173`

## 🛠️ Tech Stack

- **React 19**: UI library
- **React Router**: Navigation
- **Zustand**: State management
- **Axios**: API client
- **React Icons**: Icons
- **Vite**: Build tool

## 📁 Structure

```
src/
├── components/      # Navbar, Footer, ProtectedRoute
├── pages/           # Landing, Auth, Dashboards, Profile, Chat
├── services/        # API service layer
├── store/           # Zustand stores
├── App.jsx          # Routes & layout
└── main.jsx         # Entry point
```

## 🎨 Design

- Purple/blue gradient theme (#667eea → #764ba2)
- Squarish components with 8-12px border radius
- Responsive mobile-first design
- Consistent button and form styles

## 🔑 Features

- Student & mentor authentication
- Real-time search & filtering
- Profile management
- Direct messaging (polling-based)
- Protected routes by role
- Persistent auth with Zustand

## 🌐 API Integration

Backend: `http://localhost:5000/api`

Credentials stored in HTTP-only cookies via `withCredentials: true`

## 📝 Available Scripts

- `npm run dev` - Start dev server
- `npm run build` - Production build
- `npm run preview` - Preview build

---

Make sure the backend is running on port 5000 before starting frontend.

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
