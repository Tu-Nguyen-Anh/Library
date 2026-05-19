import { useEffect, useState } from 'react';
import { categoriesApi } from '../api';
import Modal from '../components/Modal';
import { useAuth } from '../contexts/AuthContext';
import type { CategoryRequest, CategoryResponse } from '../types';

export default function CategoriesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [list, setList] = useState<CategoryResponse[]>([]);
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<CategoryResponse | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState<CategoryRequest>({ name: '' });
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setList(await categoriesApi.filter({ keyword, page, size: 10 }));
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
      if (editing) await categoriesApi.update(editing.id, form);
      else await categoriesApi.create(form);
      setEditing(null);
      setShowCreate(false);
      setForm({ name: '' });
      load();
    } catch (e: any) {
      setError(e.message);
    }
  };

  const remove = async (id: number) => {
    if (!confirm('Xác nhận xoá?')) return;
    try {
      await categoriesApi.softDelete(id);
      load();
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>Danh mục</h2>
        {isAdmin && (
          <button
            className="primary"
            onClick={() => {
              setForm({ name: '' });
              setShowCreate(true);
            }}
          >
            + Thêm danh mục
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
                {isAdmin && <th>Thao tác</th>}
              </tr>
            </thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td>{c.name}</td>
                  {isAdmin && (
                    <td>
                      <div className="actions">
                        <button
                          onClick={() => {
                            setEditing(c);
                            setForm({ name: c.name });
                          }}
                        >
                          Sửa
                        </button>
                        <button className="danger" onClick={() => remove(c.id)}>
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
          title={editing ? 'Sửa danh mục' : 'Thêm danh mục'}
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
