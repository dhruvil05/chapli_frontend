// router/index.jsx
import { Route, Routes } from 'react-router-dom';
import Home from '../pages/Home';
import Login from '../pages/Auth/Login';
import NotFound from '../pages/NotFound';
import Register from '../pages/Auth/Register';
import ForgotPasswordPage from '../pages/Auth/ForgotPassword';
import ProtectedRoute from '../utils/ProtectedRoute';
import { PublicRoute, AuthRedirect } from '../utils/PublicRoute';
import Test from '../pages/Test';
import Chat from '../pages/Chat';
import NewChat from '../pages/NewChat';
import MainLayout from '../components/layouts/MainLayout';



const AppRoutes = () => {

  return (
    <Routes>
      {/* Public routes - accessible only when NOT logged in */}
      <Route element={<PublicRoute />} >
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>


      {/* Protected routes - require authentication */}
      <Route element={<ProtectedRoute />} >
        <Route element={<MainLayout />} >
          <Route path="/chats/:id" element={<Chat />} />
          <Route path="/chats" element={<Chat />} />
          <Route path="/new-chat" element={<NewChat />} />
          {/* <Route path="/chats" element={<Chat />} /> */}
        </Route>
        {/* <Route path="/" element={<Home />} /> */}
      </Route>


      {/* Home route - redirect based on auth status */}
      <Route path="/" element={
        <AuthRedirect
          authenticatedPath="/chats"
          unauthenticatedPath="/login"
        />
      } />

      {/* 404 route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};


export default AppRoutes