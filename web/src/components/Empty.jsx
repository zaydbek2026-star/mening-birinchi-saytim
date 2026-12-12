import { Link } from 'react-router-dom';

export default function Empty({ icon, title, text, action, to }) {
  return (
    <div className="empty">
      <div className="empty-ico">{icon}</div>
      <b>{title}</b>
      {text && <p>{text}</p>}
      {action && to && (
        <Link to={to} className="btn btn-primary">
          {action}
        </Link>
      )}
    </div>
  );
}
