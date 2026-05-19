import { useEffect, useState } from 'react';
import { authorsApi } from '../api';
import Modal from '../components/Modal';
import { useAuth } from '../contexts/AuthContext';
import type { AuthorRequest, AuthorResponse } from '../types';

const empty: AuthorRequest = { name: '', year: 2000, description: '' };

export default function AuthorsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [list, setList] = useState<AuthorResponse[]>([]);
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<AuthorResponse | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState<AuthorRequest>(empty);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setList(await authorsApi.filter({ keyword, page, size: 10 }));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) await authorsApi.update(editing.id, form);
      else await authorsApi.create(form);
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
      await authorsApi.softDelete(id);
      load();
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>Tác giả</h2>
        {isAdmin && (
          <button
            className="primary"
            onClick={() => {
              setForm(empty);
              setShowCreate(true);
            }}
          >
            + Thêm tác giả
          </button>
        )}
      </div>

      <div className="card">
        <div className="toolbar">
          <div>
            <label>Từ khoá</label>
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm theo tên..."
            />
          </div>
          <button
            onClick={() => {
              setPage(1);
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
                <th>Tên</th>
                <th>Năm</th>
                <th>Mô tả</th>
                {isAdmin && <th>Thao tác</th>}
              </tr>
            </thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.id}>
                  <td>{a.id}</td>
                  <td>{a.name}</td>
                  <td>{a.year}</td>
                  <td>{a.description}</td>
                  {isAdmin && (
                    <td>
                      <div className="actions">
                        <button
                          onClick={() => {
                            setEditing(a);
                            setForm({ name: a.name, year: a.year, description: a.description });
                          }}
                        >
                          Sửa
                        </button>
                        <button className="danger" onClick={() => remove(a.id)}>
                          Xoá
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div className="pagination">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
            ← Trước
          </button>
          <span>Trang {page}</span>
          <button disabled={list.length < 10} onClick={() => setPage(page + 1)}>
            Sau →
          </button>
        </div>
      </div>

      {(showCreate || editing) && (
        <Modal
          title={editing ? 'Sửa tác giả' : 'Thêm tác giả'}
          onClose={() => {
            setEditing(null);
            setShowCreate(false);
          }}
        >
          <form onSubmit={submit}>
            <div className="field">
              <label>Tên *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Năm</label>
              <input
                type="number"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
              />
            </div>
            <div className="field">
              <label>Mô tả</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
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
