// router/index.jsx
import { Route, Routes } from 'react-router-dom';
import Home from '../pages/Home';
import Login from '../pages/Auth/Login';
import NotFound from '../pages/NotFound';
import Register from '../pages/Auth/Register';
import ForgotPasswordPage from '../pages/Auth/ForgotPassword';
import ProtectedRoute from '../utils/ProtectedRoute';
import { PublicRoute, AuthRedirect } from '../utils/PublicRoute';



const AppRoutes = () => {

  return (
    <Routes>
      {/* Public routes - accessible only when NOT logged in */}
      <Route element={<PublicRoute />} >
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>


      {/* Protected routes - require authentication */}
      <Route element={<ProtectedRoute />} >
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        {/* <Route path="/" element={<Home />} /> */}
      </Route>


      {/* Home route - redirect based on auth status */}
      <Route path="/" element={
        <AuthRedirect
          authenticatedPath="/"
          unauthenticatedPath="/login"
        />
      } />

      {/* 404 route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};


export default AppRoutes