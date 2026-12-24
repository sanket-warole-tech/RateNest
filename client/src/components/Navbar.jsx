import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <nav className="navbar">
            <Link to="/" className="navbar-brand">
                RateNest
            </Link>

            <div className="navbar-right">
                <span className="navbar-user">
                    {user?.name} ({user?.role})
                </span>

                <Link to="/change-password" className="nav-link">
                    Change Password
                </Link>

                <button onClick={handleLogout} className="logout-btn">
                    Logout
                </button>
            </div>
        </nav>
    );
}

export default Navbar;