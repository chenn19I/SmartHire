# SmartHire - Capstone Project

SmartHire adalah platform rekrutmen cerdas yang menghubungkan talenta terbaik (*Worker*) dengan perusahaan (*Company*). Proyek ini dilengkapi dengan asisten AI terintegrasi yang membantu pengguna (seperti memberikan analisis CV & _feedback_ otomatis).

Repositori ini terdiri dari dua bagian utama:
1. **Frontend**: React (Vite) + TypeScript + TailwindCSS
2. **Backend**: Laravel 11 (REST API) + MySQL

---

## 🛠️ Prasyarat (Prerequisites)

Pastikan sistem Anda sudah terinstal:
- **Node.js** (v18+) & **npm**
- **PHP** (v8.3+)
- **Composer**
- **MySQL** (XAMPP / Laragon / Docker)

---

## 🚀 Cara Instalasi & Menjalankan Proyek (Setup Guide)

Ikuti langkah-langkah di bawah ini setelah Anda men-_clone_ repositori ini:

### 1. Setup Backend (Laravel)

Buka terminal baru dan masuk ke folder `backend`:
```bash
cd backend
```

**a. Install Dependencies**
```bash
composer install
```

**b. Konfigurasi Environment (.env)**
Salin file `.env.example` menjadi `.env`:
```bash
cp .env.example .env
```
Buka file `.env` dan pastikan konfigurasi database sudah sesuai dengan MySQL lokal Anda:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=capstone2   # <-- Pastikan database ini sudah dibuat di MySQL!
DB_USERNAME=root
DB_PASSWORD=

# Konfigurasi AI (Groq API)
GROQ_API_KEY=your_groq_api_key_here
```

**c. Generate Application Key & Jalankan Migrasi**
```bash
php artisan key:generate
php artisan migrate
```

**d. Jalankan Server Backend**
```bash
php artisan serve
```
Backend akan berjalan di `http://127.0.0.1:8000`. Biarkan terminal ini tetap terbuka.

---

### 2. Setup Frontend (React + Vite)

Buka terminal **baru** (biarkan terminal backend tetap berjalan), lalu masuk ke folder `frontend`:
```bash
cd frontend
```

**a. Install Dependencies**
```bash
npm install
```

**b. Jalankan Development Server**
```bash
npm run dev
```
Frontend akan berjalan di `http://localhost:5173`. Buka URL tersebut di browser Anda.

---

### 3. Setup Layanan Ekstra AI (Opsional)
Jika proyek masih membutuhkan layanan *FastAPI* eksternal untuk ekstraksi awal model lokal:
1. Masuk ke folder `fast_api_fix`
2. Install _requirements_ Python: `pip install -r requirements.txt`
3. Jalankan server Uvicorn: `uvicorn main:app --reload --port 8001`

*(Catatan: Fitur feedback CV terbaru saat ini menggunakan Groq LLM API yang dipanggil langsung dari backend Laravel).*

---

## 🔑 Default Akses / Panduan Testing
- Setelah frontend berjalan, Anda dapat mendaftar (Sign Up) sebagai **Worker** (Pencari Kerja) atau **Company** (Perusahaan).
- Semua data yang Anda buat akan tersimpan di database lokal `capstone2`.
- Untuk mencoba fitur **AI CV Feedback**, daftar sebagai *Worker*, lengkapi profil & unggah CV (PDF), lalu buka menu `AI CV Feedback` di Sidebar.

---

**Dashboard Dataset Streamlit**

SmartHire juga dilengkapi dashboard interaktif berbasis Streamlit untuk membantu tim menganalisis dataset, melihat distribusi kategori pekerjaan, mengevaluasi kualitas data, dan menilai kesiapan dataset sebelum pemodelan NLP/ML.

Link dashboard:
https://capstonedatascientist-yzdfoknpqbiznrkgvuz6p8.streamlit.app/

*Happy Coding!* 🚀
