import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import './Navbar.css'

export default function Navbar() {
    const { user, setUser } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await api.post('/auth/logout');
        setUser(null);
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <Link to="/" className="logo">SlotIQ</Link>
            <div className="nav-right">
                {user ? (
                    <>
                        {user.role === 'admin' && <Link to="/admin">Admin</Link>}
                        <Link to="/my-bookings">My Bookings</Link>
                        <span>Welcome, {user.user_name}</span>
                        <button onClick={handleLogout}>Logout</button>
                    </>
                ) : (
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/register">Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
}