## Mô tả thay đổi

- Tóm tắt ngắn gọn mục đích của PR và các thay đổi chính.

## Checklist

- [ ] `npm run type-check` không có lỗi TypeScript (`strict: true`).
- [ ] `npm run lint` (ESLint + `cargo clippy -- -D warnings`) pass hoàn toàn.
- [ ] `npm run build` build frontend thành công.
- [ ] Đã kiểm tra IPC validation hai đầu (Zod phía Frontend & `serde` + `validator` phía Rust).
- [ ] Không thay đổi `.env` cục bộ hoặc để lộ secrets.
