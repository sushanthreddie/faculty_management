import { Link } from 'react-router-dom';
import { IconEmptyBox } from '../components/Icons';

export default function NotFound() {
  return (
    <div className="empty-state" style={{ padding: '80px 20px' }}>
      <IconEmptyBox size={48} />
      <h3>Page not found</h3>
      <p>The requested page does not exist</p>
      <Link to="/dashboard" className="btn btn-primary" style={{ marginTop: 16, display: 'inline-block' }}>
        Back to Dashboard
      </Link>
    </div>
  );
}
