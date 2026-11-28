import {useNavigate} from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
    const {user, logout} = useAuth();
    const navigate = useNavigate();

    if (!user) return null;

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const isRecruiter = user.role === 'recruiter';

    return (
    <nav className={`navbar navbar-expand-lg navbar-dark ${isRecruiter ? 'bg-dark' : 'bg-primary'} shadow-sm sticky-top`}>
      <div className="container">
        <span className="navbar-brand fw-bold d-flex align-items-center">
          <i className={`bi bi-layers-fill me-2 ${isRecruiter ? 'text-primary' : 'text-white'}`}></i>
          ScaleOps
          <span className="badge bg-light text-dark ms-2 text-uppercase" style={{ fontSize: '0.7rem' }}>
            {user.role}
          </span>
        </span>

        <div className="d-flex align-items-center gap-3">
          <span className="text-white-50 small d-none d-md-inline">
            <i className="bi bi-person-circle me-1"></i> {user.email}
          </span>
          <button onClick={handleLogout} className="btn btn-outline-light btn-sm fw-semibold">
            <i className="bi bi-box-arrow-right me-1"></i> Logout
          </button>
        </div>
      </div>
    </nav>
  );
}