// import './App.css'
import { BrowserRouter } from 'react-router-dom'
import AppRoutes from './router/AppRoutes'
import { AuthProvider } from './context/AuthContext'
import { SocketProvider } from './context/SocketContext';
import { ChatProvider } from './context/ChatContext';

function App() {

  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <ChatProvider>
            <AppRoutes />
          </ChatProvider>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
