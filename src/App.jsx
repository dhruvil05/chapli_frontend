// import './App.css'
import { BrowserRouter } from 'react-router-dom'
import AppRoutes from './router/AppRoutes'
import { AuthProvider } from './context/AuthContext'
import { SocketProvider } from './context/SocketContext';
import { ChatProvider } from './context/ChatContext';

function App() {

  return (
    <BrowserRouter>
      <SocketProvider>
        <ChatProvider>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </ChatProvider>
      </SocketProvider>
    </BrowserRouter>
  )
}

export default App
