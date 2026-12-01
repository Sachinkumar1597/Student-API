
import { Link, useLocation } from 'react-router-dom';
import './Navbar.css';

function Navbar() {
    const location = useLocation();

    const is_active = (path) => {
        if (path === '/') return location.pathname === '/';
        return location.pathname.startsWith(path);
    };

    return (
        <nav className="main-navbar">
            <div className="navbar-container">

                <Link to="/" className="navbar-logo">
                    Student<span>Management</span>
                </Link>

                <div className="navbar-links">
                    <Link
                        to="/"
                        className={is_active('/') ? 'nav-link active' : 'nav-link'}
                    >
                        Dashboard
                    </Link>

                    <Link
                        to="/add-student"
                        className={is_active('/add-student') ? 'nav-link active' : 'nav-link'}
                    >
                        + Add Student
                    </Link>
                </div>

            </div>
        </nav>
    );
}

export default Navbar;
