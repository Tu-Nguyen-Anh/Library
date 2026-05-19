import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  return (
    <div className="layout">
      <aside className="sidebar">
        <h1>📚 Library</h1>
        <nav>
          <NavLink to="/books">Sách</NavLink>
          <NavLink to="/authors">Tác giả</NavLink>
          <NavLink to="/categories">Danh mục</NavLink>
          <NavLink to="/borrows">Mượn sách</NavLink>
          <NavLink to="/fines">Phạt</NavLink>
          {isAdmin && <NavLink to="/users">Người dùng</NavLink>}
        </nav>
        {user && (
          <div className="user-box">
            <div className="name">{user.full_name}</div>
            <div className="role">
              <span className={`badge ${user.role.toLowerCase()}`}>{user.role}</span>
            </div>
            <button onClick={logout}>Đăng xuất</button>
          </div>
        )}
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
