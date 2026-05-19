import { useEffect, useState } from 'react';
import { usersApi } from '../api';
import Modal from '../components/Modal';
import type { UserFilter, UserRequest, UserResponse, UserRole, UserStatus } from '../types';

const empty: UserRequest = {
  full_name: '',
  email: '',
  phone_number: '',
  password_hash: '',
  role: 'READER',
  status: 'ACTIVE',
};

export default function UsersPage() {
  const [list, setList] = useState<UserResponse[]>([]);
  const [filter, setFilter] = useState<UserFilter>({
    keyword: '',
    role: 'READER',
    status: 'ACTIVE',
    page: 1,
    size: 10,
  });
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<UserResponse | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState<UserRequest>(empty);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setList(await usersApi.filter(filter));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filter.page]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) await usersApi.update(editing.id, form);
      else await usersApi.create(form);
      setEditing(null);
      setShowCreate(false);
      setForm(empty);
      load();
    } catch (e: any) {
      setError(e.message);
    }
  };

  const remove = async (id: number) => {
    if (!confirm('Xác nhận xoá?')) return;
    try {
      await usersApi.softDelete(id);
      load();
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>Người dùng</h2>
        <button
          className="primary"
          onClick={() => {
            setForm(empty);
            setShowCreate(true);
          }}
        >
          + Thêm người dùng
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <div>
            <label>Từ khoá</label>
            <input
              value={filter.keyword}
              onChange={(e) => setFilter({ ...filter, keyword: e.target.value })}
              placeholder="Tên hoặc email..."
            />
          </div>
          <div>
            <label>Role</label>
            <select
              value={filter.role}
              onChange={(e) => setFilter({ ...filter, role: e.target.value as UserRole })}
            >
              <option value="ADMIN">ADMIN</option>
              <option value="READER">READER</option>
            </select>
          </div>
          <div>
            <label>Trạng thái</label>
            <select
              value={filter.status}
              onChange={(e) => setFilter({ ...filter, status: e.target.value as UserStatus })}
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="LOCKED">LOCKED</option>
            </select>
          </div>
          <button
            onClick={() => {
              setFilter({ ...filter, page: 1 });
              load();
            }}
          >
            🔍 Tìm
          </button>
        </div>
        {error && <div className="error">{error}</div>}
        {loading ? (
          <div className="loading">Đang tải...</div>
        ) : list.length === 0 ? (
          <div className="empty">Không có dữ liệu</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Họ tên</th>
                <th>Email</th>
                <th>SĐT</th>
                <th>Role</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {list.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.full_name}</td>
                  <td>{u.email}</td>
                  <td>{u.phone_number}</td>
                  <td>
                    <span className={`badge ${u.role.toLowerCase()}`}>{u.role}</span>
                  </td>
                  <td>
                    <span className={`badge ${u.status.toLowerCase()}`}>{u.status}</span>
                  </td>
                  <td>
                    <div className="actions">
                      <button
                        onClick={() => {
                          setEditing(u);
                          setForm({
                            full_name: u.full_name,
                            email: u.email,
                            phone_number: u.phone_number,
                            password_hash: '',
                            role: u.role,
                            status: u.status,
                          });
                        }}
                      >
                        Sửa
                      </button>
                      <button className="danger" onClick={() => remove(u.id)}>
                        Xoá
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div className="pagination">
          <button
            disabled={filter.page <= 1}
            onClick={() => setFilter({ ...filter, page: filter.page - 1 })}
          >
            ← Trước
          </button>
          <span>Trang {filter.page}</span>
          <button
            disabled={list.length < filter.size}
            onClick={() => setFilter({ ...filter, page: filter.page + 1 })}
          >
            Sau →
          </button>
        </div>
      </div>

      {(showCreate || editing) && (
        <Modal
          title={editing ? 'Sửa người dùng' : 'Thêm người dùng'}
          onClose={() => {
            setEditing(null);
            setShowCreate(false);
          }}
        >
          <form onSubmit={submit}>
            <div className="field">
              <label>Họ tên *</label>
              <input
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="field">
              <label>SĐT</label>
              <input
                value={form.phone_number}
                onChange={(e) => setForm({ ...form, phone_number: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Mật khẩu {editing ? '(để trống nếu giữ nguyên)' : '*'}</label>
              <input
                type="password"
                required={!editing}
                value={form.password_hash}
                onChange={(e) => setForm({ ...form, password_hash: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
              >
                <option value="ADMIN">ADMIN</option>
                <option value="READER">READER</option>
              </select>
            </div>
            <div className="field">
              <label>Trạng thái</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as UserStatus })}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="LOCKED">LOCKED</option>
              </select>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setShowCreate(false);
                }}
              >
                Huỷ
              </button>
              <button type="submit" className="primary">
                Lưu
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
