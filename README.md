# Tauri Template

Template ứng dụng desktop chuẩn production xây dựng trên **Tauri v2**, **Rust Core**, **React**, **Vite**, **TypeScript (Strict)** và **Tailwind CSS v4** với kiến trúc Feature-Based Hybrid và cơ chế IPC kiểm tra kiểu dữ liệu hai đầu.

## 1. Tech Stack & Phiên bản

- **Desktop Runtime:** Tauri `2.13.1` (`@tauri-apps/cli` `^2.13.1`, `@tauri-apps/api` `^2.13.0`)
- **Rust Core:** `tauri` `2.13.1`, `tauri-build` `2.8.1`, `serde` `1.0.230`, `serde_json` `1.0.157`, `validator` `0.21.0`, `dotenvy` `0.15.7` (`edition = "2024"`, `rust-toolchain.toml` channel `stable`)
- **Frontend:** React `^19.3.1`, Vite `^8.4.5`, TypeScript `^6.0.3` (`strict: true`)
- **Styling & UI:** Tailwind CSS `^4.3.5` (`@tailwindcss/vite` `^4.3.5`), `clsx` `^2.1.1`, `tailwind-merge` `^3.7.3`, `lucide-react` `^1.96.0`
- **Validation & IPC:** Zod `^4.6.7` + `src/lib/ipc.ts` + `tauri::ipc::Channel`
- **Quality & Git Hooks:** ESLint `^10.17.0` (Flat Config + `eslint-config-prettier`), Prettier `^3.10.3` (`prettier-plugin-tailwindcss`), Husky `^9.1.7`, `lint-staged` `^17.7.1`, Commitlint `^21.3.0`

## 2. Cấu trúc thư mục

- `src/lib/ipc.ts`: Wrapper IPC định kiểu (`invokeTyped`, `createTypedChannel`) kết hợp Zod.
- `src/features/example/`: Module mẫu theo Feature-Based Hybrid (`ipc/`, `schemas/`, `services/`, `types/`, `components/`).
- `src/styles/global.css`: Entrypoint Tailwind CSS v4 (`@import "tailwindcss";`).
- `src/utils/cn.ts`: Helper `cn()` kết hợp `clsx` và `tailwind-merge`.
- `src-tauri/src/`: Rust Core (`lib.rs`, `main.rs`, `commands/example.rs`), `capabilities/default.json` và `tauri.conf.json`.
- `scripts/dev.mjs`: Script khởi chạy `tauri dev` đồng bộ `PORT` từ `.env` (mặc định `7000`).

## 3. Biến môi trường

Sao chép `.env.example` thành `.env` nếu chưa có:

- `PORT=7000`
- `APP_ENV=development`
- `APP_URL=http://localhost:7000`

## 4. Cài đặt & Phát triển

```bash
npm install
npm run dev
```

Mặc định `npm run dev` khởi chạy Vite tại `http://localhost:7000` và mở cửa sổ desktop Tauri kết nối trực tiếp tới cổng này. Có thể ghi đè cổng tạm thời qua biến môi trường `PORT` (ví dụ `PORT=7003 npm run dev`).

## 5. Build & Đóng gói

- Build frontend: `npm run build`
- Đóng gói ứng dụng desktop (installer/executable): `npm run package`

## 6. Kiểm tra chất lượng & Git Hooks

- Kiểm tra kiểu TypeScript: `npm run type-check`
- Kiểm tra lint (ESLint + `cargo clippy -- -D warnings`): `npm run lint`
- Định dạng mã nguồn (Prettier + `cargo fmt`): `npm run format`
- Git hooks qua Husky: `pre-commit` chạy `npx lint-staged`, `commit-msg` kiểm tra Conventional Commits bằng Commitlint.
