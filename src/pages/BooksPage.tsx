import { useEffect, useState } from 'react';
import { authorsApi, booksApi, categoriesApi } from '../api';
import Modal from '../components/Modal';
import { useAuth } from '../contexts/AuthContext';
import type { AuthorResponse, BookRequest, BookResponse, CategoryResponse } from '../types';

const empty: BookRequest = {
  title: '',
  description: '',
  isbn: '',
  name: '',
  publisher: '',
  publish_year: '',
  total_quantity: 1,
  available_quantity: 1,
  author_id: 0,
  category_id: 0,
};

export default function BooksPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [list, setList] = useState<BookResponse[]>([]);
  const [authors, setAuthors] = useState<AuthorResponse[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<BookResponse | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState<BookRequest>(empty);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setList(await booksApi.filter({ keyword, page, size: 10 }));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page]);

  useEffect(() => {
    authorsApi.filter({ keyword: '', page: 1, size: 100 }).then(setAuthors).catch(() => {});
    categoriesApi
      .filter({ keyword: '', page: 1, size: 100 })
      .then(setCategories)
      .catch(() => {});
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) await booksApi.update(editing.id, form);
      else await booksApi.create(form);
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
      await booksApi.softDelete(id);
      load();
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>Sách</h2>
        {isAdmin && (
          <button
            className="primary"
            onClick={() => {
              setForm({
                ...empty,
                author_id: authors[0]?.id || 0,
                category_id: categories[0]?.id || 0,
              });
              setShowCreate(true);
            }}
          >
            + Thêm sách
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
              placeholder="Tìm theo tiêu đề..."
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
                <th>Tiêu đề</th>
                <th>ISBN</th>
                <th>Tác giả</th>
                <th>Danh mục</th>
                <th>SL</th>
                <th>Có sẵn</th>
                {isAdmin && <th>Thao tác</th>}
              </tr>
            </thead>
            <tbody>
              {list.map((b) => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td>{b.title}</td>
                  <td>{b.isbn}</td>
                  <td>{b.author_name || b.author_id}</td>
                  <td>{b.category_name || b.category_id}</td>
                  <td>{b.total_quantity}</td>
                  <td>{b.available_quantity}</td>
                  {isAdmin && (
                    <td>
                      <div className="actions">
                        <button
                          onClick={() => {
                            setEditing(b);
                            setForm({
                              title: b.title,
                              description: b.description || '',
                              isbn: b.isbn,
                              name: b.name || '',
                              publisher: b.publisher || '',
                              publish_year: b.publish_year || '',
                              total_quantity: b.total_quantity,
                              available_quantity: b.available_quantity,
                              author_id: b.author_id,
                              category_id: b.category_id,
                            });
                          }}
                        >
                          Sửa
                        </button>
                        <button className="danger" onClick={() => remove(b.id)}>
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
          title={editing ? 'Sửa sách' : 'Thêm sách'}
          onClose={() => {
            setEditing(null);
            setShowCreate(false);
          }}
        >
          <form onSubmit={submit}>
            <div className="field">
              <label>Tiêu đề *</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Tên</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="field">
              <label>ISBN</label>
              <input
                value={form.isbn}
                onChange={(e) => setForm({ ...form, isbn: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Mô tả</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="field">
              <label>NXB</label>
              <input
                value={form.publisher}
                onChange={(e) => setForm({ ...form, publisher: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Năm xuất bản</label>
              <input
                value={form.publish_year}
                onChange={(e) => setForm({ ...form, publish_year: e.target.value })}
              />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <div className="field" style={{ flex: 1 }}>
                <label>Tổng SL</label>
                <input
                  type="number"
                  min="0"
                  value={form.total_quantity}
                  onChange={(e) => setForm({ ...form, total_quantity: Number(e.target.value) })}
                />
              </div>
              <div className="field" style={{ flex: 1 }}>
                <label>Có sẵn</label>
                <input
                  type="number"
                  min="0"
                  value={form.available_quantity}
                  onChange={(e) =>
                    setForm({ ...form, available_quantity: Number(e.target.value) })
                  }
                />
              </div>
            </div>
            <div className="field">
              <label>Tác giả *</label>
              <select
                value={form.author_id}
                onChange={(e) => setForm({ ...form, author_id: Number(e.target.value) })}
              >
                <option value={0}>-- Chọn --</option>
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Danh mục *</label>
              <select
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: Number(e.target.value) })}
              >
                <option value={0}>-- Chọn --</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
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
