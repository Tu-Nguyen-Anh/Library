# Library

Frontend cho hệ thống quản lý thư viện. React + Vite + TypeScript.

## Yêu cầu

- Node.js 18+
- Backend Spring Boot chạy ở `http://localhost:8080`

## Chạy dev

```bash
npm install
npm run dev
```

Mở http://localhost:5173

## Build production

```bash
npm run build
```

## Cấu trúc

- `src/api/` — axios client và các hàm gọi REST API
- `src/contexts/` — AuthContext (lưu token, user hiện tại)
- `src/pages/` — Login, Register, Books, Authors, Categories, Users, Borrows, Fines
- `src/components/` — Layout sidebar, Modal
- `src/types/` — TypeScript types khớp DTO của backend

Vite proxy `/api` → `http://localhost:8080`.
