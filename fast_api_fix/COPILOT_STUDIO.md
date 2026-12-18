# Panduan Integrasi Copilot Studio, Power Automate, FastAPI, dan Web Embed

Dokumen ini menjelaskan cara menghubungkan chatbot **Microsoft Copilot Studio** ke **FastAPI (`fast_api_fix`)** dan menampilkannya langsung di widget chat **SmartHire (`frontend`)**.

---

## Arsitektur Alur

1. **Web (`frontend`)**: [ChatBot.tsx](../frontend/src/app/components/ChatBot.tsx) memuat [CopilotWebChat.tsx](../frontend/src/app/components/CopilotWebChat.tsx) secara *lazy-load* dan meminta token sementara ke FastAPI (`GET /api/copilot/token`).
2. **Direct Line Token (`fast_api_fix`)**: FastAPI menukar `COPILOT_TOKEN_ENDPOINT` atau `DIRECTLINE_SECRET` menjadi token Direct Line sementara sehingga secret tidak pernah terekspos di browser.
3. **Copilot Studio -> FastAPI**: Agent Copilot Studio memanggil `POST /recommend` di FastAPI (baik **langsung** lewat REST API Tool maupun **melalui Power Automate** jika diperlukan) dengan header `x-api-key`.

---

## 1. Setup FastAPI (`fast_api_fix`)

1. Install dependensi:
   ```bash
   cd fast_api_fix
   pip install -r requirements.txt
   ```
2. Salin `.env.example` menjadi `.env` (jika belum ada), lalu isi:
   - `API_KEY`: buat secret acak dengan:
     ```bash
     python -c "import secrets; print(secrets.token_urlsafe(32))"
     ```
   - `PUBLIC_URL`: URL HTTPS publik FastAPI Anda (mis. hasil deploy Hugging Face/Render atau tunnel `cloudflared` / `ngrok` saat pengembangan lokal), tanpa `/` di akhir.
   - `COPILOT_TOKEN_ENDPOINT` **atau** `DIRECTLINE_SECRET` (lihat langkah 3 di bawah).
3. Jalankan server FastAPI:
   ```bash
   uvicorn main:app --host 0.0.0.0 --port 8001
   ```
   Cek endpoint kesehatan di `http://127.0.0.1:8001/health`.

> **Catatan:** Copilot Studio dan Power Automate berjalan di cloud Microsoft, sehingga `PUBLIC_URL` harus berupa HTTPS yang dapat diakses publik saat memanggil `POST /recommend`.

---

## 2. Menghubungkan Copilot Studio ke FastAPI

Buka agent Anda di Microsoft Copilot Studio (`Tools` > `Add a tool`).

### Opsi A — Langsung ke FastAPI via MCP Server (Direkomendasikan jika tab `REST API` tidak tersedia)
1. Di panel **Alat**, klik **`+`** > tab **`MCP`** (atau **`+ Tambahkan` > Model Context Protocol**).
2. Isi form **Tambahkan server MCP**:
   - **Nama server:** `SmartHire CV Recommender`
   - **Deskripsi server:** `Menganalisis teks CV, daftar skill, atau file PDF CV pengguna untuk memberikan rekomendasi pekerjaan SmartHire.`
   - **URL Server:** `https://<PUBLIC_URL>/mcp`
   - **Autentikasi:** pilih **Kunci API** (`Header`), **Nama header:** `x-api-key`, **Nilai kunci:** isi dengan `API_KEY` dari `.env`.
3. Klik **Tambahkan** — otomatis muncul 2 tool: `recommend_job` (teks CV/skill) dan `recommend_job_from_file` (PDF Base64).

### Opsi B — Langsung ke FastAPI via REST API Tool (jika tab `REST API` tersedia)
1. Pilih **New tool** > **REST API**.
2. Import skema OpenAPI dari `https://<PUBLIC_URL>/openapi.json` (atau atur manual ke `POST https://<PUBLIC_URL>/recommend` dengan body `{"cv_text": "<string>"}`).
3. Pada konfigurasi autentikasi, pilih **API key** di **Header** dengan nama `x-api-key` dan isi nilainya sesuai `API_KEY` di `.env`.
4. Uji tool `recommendJob` dengan input skill/teks CV, misalnya `"Python, TensorFlow, Pandas, SQL"`.

### Opsi C — Melalui Power Automate (Opsional, jika butuh orkestrasi tambahan)
Gunakan opsi ini jika Anda ingin menambahkan logika lanjutan (misalnya mencatat riwayat ke Excel/SharePoint/Dataverse atau mengirim email) sebelum/sesudah memanggil FastAPI:
1. Di Copilot Studio, tambahkan tool **New agent flow** / **Power Automate flow** dengan trigger *When an agent calls the flow* (input teks `cv_text`).
2. Tambahkan action **HTTP**:
   - **Method**: `POST`
   - **URI**: `https://<PUBLIC_URL>/recommend`
   - **Headers**:
     - `Content-Type`: `application/json`
     - `x-api-key`: `<API_KEY>`
   - **Body**:
     ```json
     {
       "cv_text": "@{triggerBody()?['text']}"
     }
     ```
3. Tambahkan **Parse JSON** (opsional) lalu **Respond to the agent** untuk mengembalikan hasil rekomendasi (`Rekomendasi Utama`, `Model Confidence`, `Skills`, dll.) ke Copilot Studio.

> **Jika pengguna mengunggah file CV PDF langsung di chat:**
> Di Topic Copilot Studio, gunakan node **Question** (**Identify: File**, centang **Include file metadata** pada `... > Properties > Entity recognition`), lalu teruskan `{ contentBytes: Topic.CVFile.Content, name: Topic.CVFile.Name }` ke Agent Flow. Di dalam Power Automate, kirim HTTP `POST` ke `https://<PUBLIC_URL>/recommend-file` (header `x-api-key`) dengan body JSON:
> ```json
> {
>   "filename": "<dynamic_content_name>",
>   "file_base64": "<dynamic_content_contentBytes>"
> }
> ```

---

## 3. Mengambil Kredensial Embed untuk Web

Pilih salah satu cara di Copilot Studio (pastikan bot sudah di-**Publish**):

1. **Cara 1 (`COPILOT_TOKEN_ENDPOINT` — disarankan untuk akses publik tanpa login Microsoft):**
   - Buka **Channels** > **Custom website** (atau **Mobile app**).
   - Salin **Token Endpoint** URL dan masukkan ke `COPILOT_TOKEN_ENDPOINT=` di `fast_api_fix/.env`.
2. **Cara 2 (`DIRECTLINE_SECRET`):**
   - Buka **Settings** > **Security** > **Web channel security**.
   - Salin **Secret 1** dan masukkan ke `DIRECTLINE_SECRET=` di `fast_api_fix/.env`.

---

## 4. Setup Frontend (`frontend`)

1. Salin `frontend/.env.example` menjadi `frontend/.env.local` (atau atur di environment variables Vercel):
   ```env
   VITE_COPILOT_TOKEN_URL=http://127.0.0.1:8001/api/copilot/token
   ```
   *(Ganti dengan `https://<PUBLIC_URL>/api/copilot/token` saat deploy ke produksi.)*
2. Jalankan frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Buka SmartHire dan klik ikon chat di kanan atas header untuk mencoba widget Copilot Studio.
