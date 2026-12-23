# Hướng dẫn cho AI Agent (`tauri_template`)

## 1. Ngữ cảnh & Kiến trúc

- Ứng dụng desktop **Tauri v2** + **Rust Core** + **React 19** + **Vite** + **TypeScript Strict** + **Tailwind CSS v4**.
- Frontend theo **Feature-Based Hybrid**: root (`src/App.tsx`, `src/main.tsx`) mỏng; mỗi tính năng nằm trong `src/features/<feature>/` gồm `ipc/`, `schemas/`, `services/`, `types/`, `components/`.
- Backend Rust nằm trong `src-tauri/src/`, command tách vào `src-tauri/src/commands/`, `lib.rs` chỉ khởi tạo `tauri::Builder`, `WebviewWindow`, và `tauri::generate_handler![]`.

## 2. Quy tắc IPC & Bảo mật bắt buộc

- Chỉ dùng Tauri v2 (`WebviewWindow`, `tauri::ipc::Channel`, `#[tauri::command]`, `capabilities/default.json`, CSP chặt trong `tauri.conf.json`). Tuyệt đối không dùng API Tauri v1 (`allowlist`, `@tauri-apps/api/tauri`, `WindowBuilder` v1).
- Mọi lời gọi IPC phải đi qua `src/lib/ipc.ts` (`invokeTyped` / `createTypedChannel`) và được validate bằng **Zod** ở Frontend lẫn **serde + validator** ở Rust.
- Không hardcode port `1420`; `PORT` đọc từ `.env` (mặc định `7000`) qua `vite.config.ts` và `scripts/dev.mjs`.

## 3. Quy chuẩn UI & Style

- Dùng Tailwind CSS v4 (`@tailwindcss/vite` + `@import "tailwindcss";` trong `src/styles/global.css`), không tạo `tailwind.config.js`.
- Dùng `cn()` từ `src/utils/cn.ts` khi gộp class động và icon từ `lucide-react`.

## 4. Cổng kiểm tra chất lượng (Quality Gates)

- Trước khi hoàn tất tác vụ, luôn chạy và đảm bảo pass:
  1. `npm run type-check` (`tsc --noEmit`)
  2. `npm run lint` (`eslint .` và `cargo clippy --all-targets -- -D warnings`)
  3. `npm run build` (`vite build`)
- Commit tuân thủ Conventional Commits (`commitlint`), định dạng code bằng `npm run format`.
- Không tạo thêm file `.md` thừa ngoài `README.md`, `AGENTS.md`, `CLAUDE.md`, `.github/pull_request_template.md`.
