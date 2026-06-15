# Chapli Frontend

A modern React chat application frontend built with Vite, TailwindCSS, and Socket.io. Features real-time messaging, group chats, user authentication, and a responsive UI.

## Features

- **Real-time Chat**: Instant message delivery with Socket.io
- **Group Chats**: Create and manage group conversations
- **User Authentication**: Secure login and registration with JWT
- **Responsive Design**: Works seamlessly on desktop and mobile
- **User Profiles**: View and manage user profiles
- **Status Indicators**: See online/offline user status
- **Modern UI**: Built with TailwindCSS for beautiful, accessible components
- **State Management**: Redux for global state management
- **API Integration**: Axios for HTTP requests with interceptors

## Tech Stack

- **Framework**: React 19
- **Build Tool**: Vite 6.3.1
- **Styling**: TailwindCSS 4.1.4
- **State Management**: Redux Toolkit 2.7.0
- **Routing**: React Router DOM 7.5.1
- **Real-time**: Socket.io Client 4.8.1
- **HTTP Client**: Axios 1.8.4
- **Data Fetching**: TanStack React Query 5.74.4
- **Icons**: Lucide React 0.503.0
- **Utilities**: js-cookie 3.0.5
- **Linting**: ESLint 9.22.0
- **Syntax Highlighting**: SWC (Fast Refresh)

## Prerequisites

Before running the project, ensure you have installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Git** (optional, for version control)

## Installation

1. **Navigate to the frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Create environment file** (copy from template):
   ```bash
   # For development
   cp .env.development.local .env.local
   ```
   Or create a `.env.local` file manually with the required variables below.

## Configuration

### Environment Variables

The frontend uses environment files to configure API and Socket connections. Create a `.env.local` file (for local development) with:

```env
# Backend API Configuration
VITE_API_URL=http://localhost:3000/api
VITE_SOCKET_URL=http://localhost:3000
```

### Environment Files Reference

| File | Purpose |
|------|---------|
| `.env.development` | Default development settings |
| `.env.local` | Local overrides (gitignored) |
| `.env.production` | Production settings |

### Environment Variables Explanation

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:3000/api` |
| `VITE_SOCKET_URL` | WebSocket server URL | `http://localhost:3000` |

For production:
```env
VITE_API_URL=https://your-api-domain.com/api
VITE_SOCKET_URL=https://your-api-domain.com
```

## Running the Project

### Development Mode

```bash
npm run dev
```

The development server will start on `http://localhost:5173` with Hot Module Replacement (HMR) enabled. The browser will automatically reload when you save files.

### Production Build

```bash
npm run build
```

This creates an optimized production build in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

Previews the production build locally before deployment.

### Lint Code

```bash
npm run lint
```

Check for code style issues using ESLint.

## Project Structure

```
frontend/
├── src/
│   ├── main.jsx                  # Application entry point
│   ├── App.jsx                   # Root component
│   ├── App.css                   # Global styles
│   ├── index.css                 # Root CSS
│   ├── assets/                   # Static assets (images, fonts, etc.)
│   ├── components/               # Reusable React components
│   │   ├── AddUserModal.jsx      # Modal for adding users
│   │   ├── ChatHeader.jsx        # Chat header component
│   │   ├── Message.jsx           # Message display component
│   │   ├── MessageInput.jsx      # Message input component
│   │   ├── UserMenu.jsx          # User dropdown menu
│   │   └── layouts/              # Layout components
│   │       ├── Header.jsx        # Top navigation bar
│   │       ├── MainLayout.jsx    # Main layout wrapper
│   │       └── Sidebar.jsx       # Sidebar navigation
│   ├── context/                  # React Context for state
│   │   ├── AuthContext.jsx       # Authentication context
│   │   ├── ChatContext.jsx       # Chat/message context
│   │   └── SocketContext.jsx     # WebSocket context
│   ├── pages/                    # Page components
│   │   ├── Chat.jsx              # Main chat page
│   │   ├── NewChat.jsx           # New chat creation page
│   │   ├── NotFound.jsx          # 404 page
│   │   ├── Test.jsx              # Test page
│   │   └── Auth/                 # Authentication pages
│   │       ├── auth.css          # Auth styles
│   │       ├── Login.jsx         # Login page
│   │       ├── Register.jsx      # Registration page
│   │       └── ForgotPassword.jsx # Password recovery page
│   ├── router/                   # Routing configuration
│   │   └── AppRoutes.jsx         # Route definitions
│   ├── services/                 # API and Socket services
│   │   ├── api.js                # Axios API client
│   │   └── socket.js             # Socket.io client setup
│   └── utils/                    # Utility functions
│       ├── ProtectedRoute.jsx    # Route guard for authenticated routes
│       └── PublicRoute.jsx       # Route guard for public routes
├── public/                       # Static files
├── index.html                    # HTML entry point
├── vite.config.js                # Vite configuration
├── tailwind.config.js            # TailwindCSS configuration
├── eslint.config.js              # ESLint configuration
├── package.json                  # Dependencies
└── README.md                     # This file
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (port 5173) |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint checks |

## Authentication Flow

1. **Register**: Create new account with email and password
2. **Login**: Sign in with credentials, receive JWT token
3. **Token Storage**: JWT stored in cookies for persistence
4. **Protected Routes**: Routes require valid token to access
5. **Token Refresh**: Automatic refresh before expiration
6. **Logout**: Clear token and session

## API Integration

The frontend communicates with the backend via:

### REST API
- Base URL: `VITE_API_URL` (from env)
- Axios client configured in `src/services/api.js`
- Automatic JWT token injection in headers
- Request/response interceptors for error handling

### WebSocket (Socket.io)
- Server: `VITE_SOCKET_URL` (from env)
- Real-time events for messages, typing status, user presence
- Automatic reconnection handling
- Event-based communication for live updates

## Common Tasks

### Adding a New Component

1. Create component file in `src/components/`
2. Import and use in parent component
3. Style with TailwindCSS classes

### Adding a New Page

1. Create page file in `src/pages/`
2. Add route in `src/router/AppRoutes.jsx`
3. Create layout structure if needed

### Styling

The project uses **TailwindCSS** for utility-first styling:
- Add classes directly to JSX elements
- Configure custom colors in `tailwind.config.js`
- Use Tailwind's responsive prefixes: `sm:`, `md:`, `lg:`, `xl:`, `2xl:`

Example:
```jsx
<div className="p-4 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
  Content
</div>
```

### State Management

**Context API** is used for global state:
- `AuthContext` - User authentication
- `ChatContext` - Messages and conversations
- `SocketContext` - WebSocket connection

Access context:
```jsx
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

function MyComponent() {
  const { user, logout } = useContext(AuthContext);
  // ...
}
```

## Connecting to Backend

Ensure the backend server is running before starting the frontend:

```bash
# Terminal 1: Start backend
cd backend
npm run dev

# Terminal 2: Start frontend
cd frontend
npm run dev
```

Both should be running for full functionality:
- Backend: `http://localhost:3000`
- Frontend: `http://localhost:5173`

## Building for Production

1. **Build the project**:
   ```bash
   npm run build
   ```

2. **Output directory**: `dist/` contains production-ready files

3. **Deploy**: Upload `dist/` folder to your hosting platform

4. **Update Environment**: Set production values for:
   - `VITE_API_URL` - Your production API domain
   - `VITE_SOCKET_URL` - Your production socket domain

## Environment Setup for Different Stages

### Development
```env
VITE_API_URL=http://localhost:3000/api
VITE_SOCKET_URL=http://localhost:3000
```

### Staging
```env
VITE_API_URL=https://api-staging.yourdomain.com/api
VITE_SOCKET_URL=https://api-staging.yourdomain.com
```

### Production
```env
VITE_API_URL=https://api.yourdomain.com/api
VITE_SOCKET_URL=https://api.yourdomain.com
```

## Troubleshooting

### Port 5173 already in use
```bash
npm run dev -- --port 5174
```

### Module not found errors
```bash
rm -rf node_modules package-lock.json
npm install
```

### CORS errors
- Ensure backend's `FRONTEND_ENDPOINT` matches your frontend URL
- Check `VITE_API_URL` matches backend URL

### WebSocket connection fails
- Verify backend is running
- Check `VITE_SOCKET_URL` in env files
- Ensure backend CORS allows your frontend origin

### Build size too large
```bash
npm run build -- --analyze  # If supported
```

## Performance Tips

1. **Code Splitting**: Routes are automatically code-split with React Router
2. **Image Optimization**: Use modern formats (WebP) in public folder
3. **CSS**: TailwindCSS automatically purges unused styles in production
4. **Caching**: Set proper cache headers on static assets

## Deployment Guides

### Vercel
1. Connect GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push

### Netlify
1. Connect GitHub repository
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Add environment variables

### Traditional Hosting
1. Run `npm run build`
2. Upload `dist/` folder to web server
3. Configure web server for SPA routing (fallback to index.html)

## Contributing

1. Create a new branch: `git checkout -b feature/your-feature`
2. Make changes and commit: `git commit -m "Add feature"`
3. Push to branch: `git push origin feature/your-feature`
4. Submit a pull request

## Code Quality

The project includes ESLint configuration for code quality. Run linting:

```bash
npm run lint
```

Fix auto-fixable issues:
```bash
npm run lint -- --fix
```

## Browser Support

- Chrome/Edge (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Mobile browsers

## License

ISC

---

For issues, questions, or contributions, please reach out to the development team.
