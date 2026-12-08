import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DoctorPanel = () => {
  const { role } = useAuth();

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  return (
    <div className="page-container">
      <h1>Doctor Panel</h1>
      <div className="form-card">
        <p>
          Welcome, Doctor. Use this panel to manage patient consultation
          statuses (<code>booked → checked-in → in-consultation → completed</code>)
          and toggle availability.
        </p>
      </div>
    </div>
  );
};

export default DoctorPanel;
