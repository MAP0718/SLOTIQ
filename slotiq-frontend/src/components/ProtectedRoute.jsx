import { useAuth } from "../context/AuthContext"
import { Navigate } from "react-router-dom"

const ProtectedRoute = ({children, adminOnly = false}) => {
    const {user, load} = useAuth()

    if(load) return <p>Loading...</p>
    if(user === null) return <Navigate to="/login" />
    if(adminOnly && user.role !== 'admin') return <Navigate to="/" />

    return children
}

export default ProtectedRoute