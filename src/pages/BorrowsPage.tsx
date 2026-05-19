import { useEffect, useState } from 'react';
import { booksApi, borrowsApi, usersApi } from '../api';
import Modal from '../components/Modal';
import { useAuth } from '../contexts/AuthContext';
import type {
  BookResponse,
  BorrowRequest,
  BorrowResponse,
  BorrowStatus,
  UserResponse,
} from '../types';

const today = () => {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 16);
};

export default function BorrowsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [list, setList] = useState<BorrowResponse[]>([]);
  const [books, setBooks] = useState<BookResponse[]>([]);
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [status, setStatus] = useState<BorrowStatus>('BORROWING');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState<BorrowRequest>({
    book_id: 0,
    user_id: user?.id || 0,
    due_date: today(),
  });
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setList(await borrowsApi.filter({ status, page, size: 10 }));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page, status]);

  useEffect(() => {
    booksApi.filter({ keyword: '', page: 1, size: 100 }).then(setBooks).catch(() => {});
    if (isAdmin) {
      Promise.all([
        usersApi.filter({ keyword: '', role: 'READER', status: 'ACTIVE', page: 1, size: 100 }),
        usersApi.filter({ keyword: '', role: 'ADMIN', status: 'ACTIVE', page: 1, size: 100 }),
      ])
        .then(([r, a]) => setUsers([...r, ...a]))
        .catch(() => {});
    }
  }, [isAdmin]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await borrowsApi.create(form);
      setShowCreate(false);
      setForm({ book_id: 0, user_id: user?.id || 0, due_date: today() });
      load();
    } catch (e: any) {
      setError(e.message);
    }
  };

  const returnBook = async (id: number) => {
    try {
      await borrowsApi.returnBook(id);
      load();
    } catch (e: any) {
      setError(e.message);
    }
  };

  const remove = async (id: number) => {
    if (!confirm('Xác nhận xoá?')) return;
    try {
      await borrowsApi.softDelete(id);
      load();
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>Mượn sách</h2>
        <button
          className="primary"
          onClick={() => {
            setForm({
              book_id: books[0]?.id || 0,
              user_id: user?.id || 0,
              due_date: today(),
            });
            setShowCreate(true);
          }}
        >
          + Tạo mượn
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <div>
            <label>Trạng thái</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as BorrowStatus)}>
              <option value="BORROWING">BORROWING</option>
              <option value="RETURNED">RETURNED</option>
            </select>
          </div>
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
                <th>Sách</th>
                <th>Người mượn</th>
                <th>Ngày mượn</th>
                <th>Hạn trả</th>
                <th>Ngày trả</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {list.map((b) => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td>#{b.book_id}</td>
                  <td>#{b.user_id}</td>
                  <td>{b.borrow_date?.slice(0, 16).replace('T', ' ')}</td>
                  <td>{b.due_date?.slice(0, 16).replace('T', ' ')}</td>
                  <td>{b.return_date?.slice(0, 16).replace('T', ' ') || '-'}</td>
                  <td>
                    <span className={`badge ${b.status.toLowerCase()}`}>{b.status}</span>
                  </td>
                  <td>
                    <div className="actions">
                      {b.status === 'BORROWING' && (
                        <button className="primary" onClick={() => returnBook(b.id)}>
                          Trả sách
                        </button>
                      )}
                      {isAdmin && (
                        <button className="danger" onClick={() => remove(b.id)}>
                          Xoá
                        </button>
                      )}
                    </div>
                  </td>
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

      {showCreate && (
        <Modal title="Tạo phiếu mượn" onClose={() => setShowCreate(false)}>
          <form onSubmit={submit}>
            <div className="field">
              <label>Sách *</label>
              <select
                value={form.book_id}
                onChange={(e) => setForm({ ...form, book_id: Number(e.target.value) })}
              >
                <option value={0}>-- Chọn --</option>
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} (còn: {b.available_quantity})
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Người mượn *</label>
              {isAdmin ? (
                <select
                  value={form.user_id}
                  onChange={(e) => setForm({ ...form, user_id: Number(e.target.value) })}
                >
                  <option value={0}>-- Chọn --</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.full_name} ({u.email})
                    </option>
                  ))}
                </select>
              ) : (
                <input value={`${user?.full_name} (bạn)`} disabled />
              )}
            </div>
            <div className="field">
              <label>Hạn trả *</label>
              <input
                type="datetime-local"
                required
                value={form.due_date}
                onChange={(e) => setForm({ ...form, due_date: e.target.value })}
              />
            </div>
            <div className="modal-actions">
              <button type="button" onClick={() => setShowCreate(false)}>
                Huỷ
              </button>
              <button type="submit" className="primary">
                Tạo
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
