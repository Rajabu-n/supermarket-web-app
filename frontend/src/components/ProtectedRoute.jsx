import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children }) {
  const { user } = useAuth();

  // still loading auth from localStorage
  if (user === null && localStorage.getItem("token")) {
    return null; // or loading spinner
  }

  return user ? children : <Navigate to="/login" />;
}

export default ProtectedRoute;
