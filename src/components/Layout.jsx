import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const nav = [
  { to: '/', label: 'Dashboard' },
  { to: '/laws', label: 'Laws' },
  { to: '/judgments', label: 'Judgments' },
  { to: '/drafts', label: 'Drafts' },
  { to: '/templates', label: 'Templates' },
  { to: '/questions', label: 'Legal Q&A' },
  { to: '/datasets', label: 'Datasets' },
  { to: '/training-runs', label: 'Training Runs' },
  { to: '/evaluations', label: 'Evaluations' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex">
      <aside className="w-56 bg-slate-900 text-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-700">
          <h1 className="font-semibold text-lg text-white">Legal AI Admin</h1>
        </div>
        <nav className="flex-1 p-2">
          {nav.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                'block px-3 py-2 rounded-md text-sm ' +
                (isActive ? 'bg-amber-600 text-white' : 'hover:bg-slate-800')
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-700">
          <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          <button
            onClick={handleLogout}
            className="mt-1 text-sm text-amber-400 hover:text-amber-300"
          >
            Log out
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto p-6">
        <Outlet />
      </main>
    </div>
  );
}
