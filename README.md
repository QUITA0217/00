# 校園二手教科書查詢平台（系統開發組）

架構：**React (Vite) + Node.js / Express (ESM) + SQLite (`node:sqlite`)**

## 在 VS Code 本機啟動步驟

1. 確認 Node.js 版本為 **22.5 以上**（內建 `node:sqlite`，免安裝 C++ 編譯工具）：
   ```bash
   node -v
   ```
2. 安裝相依套件：
   ```bash
   npm install
   ```
3. 一鍵同時啟動後端 API 與前端畫面：
   ```bash
   npm run dev
   ```
4. 開啟瀏覽器：`http://localhost:3000`

## SQLite 資料持久化驗證流程

1. 查詢清單：開啟瀏覽器 DevTools → **Network** 頁籤，重整頁面會看到真實 `GET /api/bootstrap` 與 `GET /api/textbooks` 請求。
2. 新增教材：點右上角「釋出教材」→ 送出表單（呼叫 `POST /api/textbooks` 寫入 `data/campus_textbooks.sqlite`）。
3. 錯誤防呆實測：故意把「出版年份／出版社」留空送出 → 後端回傳 HTTP `400 Bad Request`，顯示後端錯誤訊息且原本已填寫欄位完全保留。
4. 驗證重啟持久化：在 VS Code 終端機按 `Ctrl + C` 停止伺服器 → 重新執行 `npm run dev` → 瀏覽器按 `F5` 重新整理 → 新增的資料、狀態修改、收藏與預約對話仍完整保留。

## 主要 API Endpoints

- `GET /api/health`：檢查 SQLite 引擎狀態與各資料表筆數
- `GET /api/bootstrap`：載入教材、收藏、預約紀錄與錯誤回報
- `GET /api/textbooks`：條件查詢教材（`q`, `category`, `year`, `status`, `noteLevel`）
- `POST /api/textbooks`：新增教材（含後端 HTTP `400` 欄位驗證）
- `PUT /api/textbooks/:id`：編輯教材
- `PATCH /api/textbooks/:id/status`：更新釋出狀態
- `DELETE /api/textbooks/:id`：刪除教材
- `POST /api/saved/toggle`：切換收藏
- `POST /api/requests`：建立面交預約
- `POST /api/requests/:id/messages`：送出模擬對話訊息（支援 `simulateFail: true` 回傳 `503`）
- `POST /api/requests/:id/complete`：確認完成面交並同步更新書目狀態為 `released`
- `DELETE /api/requests/:id`：移除預約紀錄
- `POST /api/reports`：送出錯誤回報
