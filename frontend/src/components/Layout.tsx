import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-brand">🐝 Apiário Tech</div>
        <nav className="sidebar-nav">
          <NavLink to="/" end>📊 Dashboard</NavLink>
          <NavLink to="/historico">📈 Histórico</NavLink>
          <NavLink to="/importar">📁 Importar CSV</NavLink>
          <NavLink to="/colmeias">🏠 Colmeias</NavLink>
          <NavLink to="/intervencoes">🔧 Intervenções</NavLink>
          <NavLink to="/alertas">🔔 Alertas</NavLink>
        </nav>
        <div className="sidebar-footer">
          <div className="user-name">{user?.name}</div>
          <div className="user-email">{user?.email}</div>
          <button className="btn btn-secondary btn-sm mt-1" onClick={logout}>
            Terminar sessão
          </button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
