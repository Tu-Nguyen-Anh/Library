import { useEffect, useState } from 'react';
import { borrowsApi, finesApi } from '../api';
import Modal from '../components/Modal';
import { useAuth } from '../contexts/AuthContext';
import type { BorrowResponse, FineRequest, FineResponse, FineStatus } from '../types';

export default function FinesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [list, setList] = useState<FineResponse[]>([]);
  const [borrows, setBorrows] = useState<BorrowResponse[]>([]);
  const [status, setStatus] = useState<FineStatus>('UNPAID');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState<FineRequest>({ borrow_id: 0 });
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setList(await finesApi.filter({ status, page, size: 10 }));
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
    if (isAdmin) {
      borrowsApi
        .filter({ status: 'BORROWING', page: 1, size: 100 })
        .then(setBorrows)
        .catch(() => {});
    }
  }, [isAdmin]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await finesApi.create(form);
      setShowCreate(false);
      setForm({ borrow_id: 0 });
      load();
    } catch (e: any) {
      setError(e.message);
    }
  };

  const pay = async (id: number) => {
    try {
      await finesApi.pay(id);
      load();
    } catch (e: any) {
      setError(e.message);
    }
  };

  const remove = async (id: number) => {
    if (!confirm('Xác nhận xoá?')) return;
    try {
      await finesApi.softDelete(id);
      load();
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>Phạt</h2>
        {isAdmin && (
          <button
            className="primary"
            onClick={() => {
              setForm({ borrow_id: borrows[0]?.id || 0 });
              setShowCreate(true);
            }}
          >
            + Tạo phạt
          </button>
        )}
      </div>

      <div className="card">
        <div className="toolbar">
          <div>
            <label>Trạng thái</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as FineStatus)}>
              <option value="UNPAID">UNPAID</option>
              <option value="PAID">PAID</option>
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
                <th>Borrow</th>
                <th>Người dùng</th>
                <th>Số ngày trễ</th>
                <th>Tiền phạt</th>
                <th>Trạng thái</th>
                <th>Ngày trả</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {list.map((f) => (
                <tr key={f.id}>
                  <td>{f.id}</td>
                  <td>#{f.borrow_id}</td>
                  <td>#{f.user_id}</td>
                  <td>{f.days_late}</td>
                  <td>{f.fine_amount?.toLocaleString()} đ</td>
                  <td>
                    <span className={`badge ${f.status.toLowerCase()}`}>{f.status}</span>
                  </td>
                  <td>{f.paid_at?.slice(0, 16).replace('T', ' ') || '-'}</td>
                  <td>
                    <div className="actions">
                      {f.status === 'UNPAID' && (
                        <button className="primary" onClick={() => pay(f.id)}>
                          Thanh toán
                        </button>
                      )}
                      {isAdmin && (
                        <button className="danger" onClick={() => remove(f.id)}>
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
        <Modal title="Tạo phạt" onClose={() => setShowCreate(false)}>
          <form onSubmit={submit}>
            <div className="field">
              <label>Borrow ID *</label>
              <select
                value={form.borrow_id}
                onChange={(e) => setForm({ borrow_id: Number(e.target.value) })}
              >
                <option value={0}>-- Chọn --</option>
                {borrows.map((b) => (
                  <option key={b.id} value={b.id}>
                    #{b.id} - Sách #{b.book_id} - User #{b.user_id}
                  </option>
                ))}
              </select>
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
