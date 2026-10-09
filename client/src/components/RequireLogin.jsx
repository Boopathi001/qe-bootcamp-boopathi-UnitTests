import { Navigate } from "react-router-dom";
import { getUser } from "../utils/session.js";

export default function RequireLogin({ children }) {
  return getUser() ? children : <Navigate to="/login" replace />;
}
