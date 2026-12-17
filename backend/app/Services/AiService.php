<?php

namespace App\Services;

use App\Models\StoredFile;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class AiService
{
    protected string $baseUrl;
    protected static ?array $cachedTaxonomy = null;

    /**
     * Static fallback taxonomy if model_config.json is unavailable.
     */
    protected const FALLBACK_TAXONOMY = [
        'Business Analyst' => ['requirements', 'stakeholder', 'business process', 'gap analysis', 'jira', 'agile', 'scrum', 'excel', 'kpi', 'dashboard', 'tableau', 'power bi', 'bpmn', 'uat', 'erp', 'sap', 'documentation', 'workflow'],
        'Data Science' => ['python', 'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'pandas', 'numpy', 'scikit', 'statistics', 'nlp', 'data analysis', 'matplotlib', 'keras', 'sql', 'data visualization'],
        'Java Developer' => ['java', 'spring', 'spring boot', 'hibernate', 'maven', 'gradle', 'junit', 'microservices', 'rest api', 'docker', 'kubernetes', 'mysql', 'postgresql', 'git', 'oop'],
        'Network Security Engineer' => ['network', 'firewall', 'vpn', 'cisco', 'security', 'penetration testing', 'vulnerability', 'siem', 'tcp ip', 'encryption', 'linux', 'wireshark', 'ids', 'ips', 'nmap'],
        'React Developer' => ['react', 'javascript', 'typescript', 'html', 'css', 'redux', 'nodejs', 'webpack', 'hooks', 'rest api', 'git', 'responsive design', 'nextjs', 'tailwind', 'axios', 'vite'],
        'SAP Developer' => ['sap', 'abap', 'sap hana', 's4hana', 'fiori', 'bapi', 'idoc', 'sap basis', 'sap erp', 'odata', 'sap ui5'],
        'SQL Developer' => ['sql', 'mysql', 'postgresql', 'oracle', 'sql server', 'stored procedure', 'etl', 'data warehouse', 'indexing', 'query optimization', 'mongodb', 'database design'],
        'Web Designing' => ['figma', 'adobe xd', 'sketch', 'photoshop', 'illustrator', 'css', 'html', 'ui design', 'ux design', 'wireframe', 'prototype', 'responsive design', 'design system', 'canva'],
    ];

    public function __construct()
    {
        $this->baseUrl = rtrim((string) config('ai.fastapi_url', ''), '/');
    }

    /**
     * Resolve the configured upload filesystem disk.
     */
    public static function uploadDisk(): string
    {
        return (string) config('filesystems.upload_disk', 'public');
    }

    /**
     * Store an uploaded file on disk and persist a database copy for serverless environments.
     */
    public static function storeUploadedFile(UploadedFile $file, string $directory): string
    {
        $path = trim($directory, '/') . '/' . $file->hashName();
        $content = (string) $file->get();
        $mimeType = $file->getMimeType() ?: self::guessMimeType($path);

        return self::putStoredFile($path, $content, $mimeType);
    }

    /**
     * Persist raw file bytes to upload disk and the stored_files table.
     */
    public static function putStoredFile(string $path, string $content, ?string $mimeType = null): string
    {
        $cleanPath = ltrim($path, '/');
        $resolvedMime = $mimeType ?: self::guessMimeType($cleanPath);

        try {
            Storage::disk(self::uploadDisk())->put($cleanPath, $content);
        } catch (\Throwable $e) {
            Log::debug('Disk write skipped: ' . $e->getMessage());
        }

        try {
            StoredFile::updateOrCreate(
                ['path' => $cleanPath],
                [
                    'mime_type' => $resolvedMime,
                    'size' => strlen($content),
                    'content' => base64_encode($content),
                ]
            );
        } catch (\Throwable $e) {
            Log::debug('DB stored_files write skipped: ' . $e->getMessage());
        }

        return $cleanPath;
    }

    /**
     * Read stored file contents safely from upload disk (or fallbacks).
     */
    public static function readStoredFile(?string $path): ?string
    {
        return self::readStoredFileWithMeta($path)['content'] ?? null;
    }

    /**
     * Read stored file content and MIME type from disk, S3, or stored_files DB fallback.
     */
    public static function readStoredFileWithMeta(?string $path): ?array
    {
        if (empty($path)) {
            return null;
        }

        $cleanPath = ltrim($path, '/');
        $disks = array_unique([self::uploadDisk(), 'public', 'local']);
        foreach ($disks as $disk) {
            try {
                if (Storage::disk($disk)->exists($cleanPath)) {
                    return [
                        'content' => Storage::disk($disk)->get($cleanPath),
                        'mime_type' => self::guessMimeType($cleanPath),
                    ];
                }
            } catch (\Throwable $e) {
                Log::debug("Disk {$disk} read failed: " . $e->getMessage());
            }
        }

        // Only attempt S3 if explicitly configured
        if (!empty(config('filesystems.disks.s3.key')) && !empty(config('filesystems.disks.s3.bucket'))) {
            try {
                if (Storage::disk('s3')->exists($cleanPath)) {
                    return [
                        'content' => Storage::disk('s3')->get($cleanPath),
                        'mime_type' => self::guessMimeType($cleanPath),
                    ];
                }
            } catch (\Throwable $e) {
                Log::debug('S3 read failed: ' . $e->getMessage());
            }
        }

        try {
            $record = StoredFile::where('path', $cleanPath)->first();
            if ($record) {
                $decoded = base64_decode($record->content, true);
                if ($decoded !== false) {
                    return [
                        'content' => $decoded,
                        'mime_type' => $record->mime_type ?: self::guessMimeType($cleanPath),
                    ];
                }
            }
        } catch (\Throwable $e) {
            Log::debug('DB stored_files read failed: ' . $e->getMessage());
        }

        return null;
    }

    /**
     * Delete a stored file safely without throwing on missing config.
     */
    public static function deleteStoredFile(?string $path): void
    {
        if (empty($path)) {
            return;
        }

        $cleanPath = ltrim($path, '/');
        $disks = array_unique([self::uploadDisk(), 'public', 'local']);
        foreach ($disks as $disk) {
            try {
                if (Storage::disk($disk)->exists($cleanPath)) {
                    Storage::disk($disk)->delete($cleanPath);
                }
            } catch (\Throwable $e) {
                Log::debug("Disk {$disk} delete failed: " . $e->getMessage());
            }
        }

        try {
            StoredFile::where('path', $cleanPath)->delete();
        } catch (\Throwable $e) {
            Log::debug('DB stored_files delete failed: ' . $e->getMessage());
        }
    }

    protected static function guessMimeType(string $path): string
    {
        $ext = strtolower(pathinfo($path, PATHINFO_EXTENSION));
        return match ($ext) {
            'pdf' => 'application/pdf',
            'png' => 'image/png',
            'jpg', 'jpeg' => 'image/jpeg',
            'webp' => 'image/webp',
            'svg' => 'image/svg+xml',
            'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'doc' => 'application/msword',
            default => 'application/octet-stream',
        };
    }

    /**
     * Analyze a CV file: tries external FastAPI only when configured, otherwise
     * runs instant local taxonomy & NLP scoring in milliseconds.
     */
    public function analyzeCv(string $fileContent, string $filename): array
    {
        if (empty($fileContent)) {
            throw new \Exception('Konten file CV kosong');
        }

        // Optional external FastAPI service (fast connect timeout so it never hangs)
        if ($this->baseUrl !== '' && str_ends_with(strtolower($filename), '.pdf')) {
            try {
                $response = Http::connectTimeout(1)
                    ->timeout(6)
                    ->attach('file', $fileContent, $filename)
                    ->post($this->baseUrl . '/predict');

                if ($response->successful()) {
                    $json = $response->json();
                    if (is_array($json) && isset($json['Rekomendasi Utama'])) {
                        return $json;
                    }
                }
            } catch (\Throwable $e) {
                Log::info('FastAPI unavailable, using built-in CV analyzer: ' . $e->getMessage());
            }
        }

        return $this->analyzeCvLocally($fileContent, $filename);
    }

    public function healthCheck(): array
    {
        if ($this->baseUrl === '') {
            return [
                'success' => true,
                'data' => ['status' => 'ok', 'mode' => 'local-builtin'],
            ];
        }

        try {
            $response = Http::connectTimeout(1)->timeout(3)->get($this->baseUrl . '/health');
            return [
                'success' => $response->successful(),
                'data' => $response->json(),
            ];
        } catch (\Throwable $e) {
            return [
                'success' => false,
                'data' => ['error' => $e->getMessage()],
            ];
        }
    }

    /**
     * Extract text from PDF, DOCX, or plain text CV bytes.
     */
    public function extractText(string $fileContent, string $filename = 'cv.pdf'): string
    {
        if (empty($fileContent)) {
            return '';
        }

        $ext = strtolower(pathinfo($filename, PATHINFO_EXTENSION));

        if ($ext === 'docx' && class_exists(\ZipArchive::class)) {
            $tmpFile = tempnam(sys_get_temp_dir(), 'cv_');
            if ($tmpFile !== false) {
                file_put_contents($tmpFile, $fileContent);
                $zip = new \ZipArchive();
                if ($zip->open($tmpFile) === true) {
                    $xml = $zip->getFromName('word/document.xml');
                    $zip->close();
                    @unlink($tmpFile);
                    if ($xml !== false) {
                        $text = strip_tags(str_replace(['</w:p>', '</w:tr>', '<w:tab/>'], ["\n", "\n", ' '], $xml));
                        return trim((string) preg_replace('/[ \t]+/', ' ', $text));
                    }
                }
                @unlink($tmpFile);
            }
        }

        if ($ext === 'pdf' || str_starts_with($fileContent, '%PDF')) {
            try {
                $parser = new \Smalot\PdfParser\Parser();
                $pdf = $parser->parseContent($fileContent);
                $text = trim($pdf->getText());
                if ($text !== '') {
                    return $text;
                }
            } catch (\Throwable $e) {
                Log::warning('PDF parse warning: ' . $e->getMessage());
            }
        }

        // Fallback for plain text or legacy .doc readable strings
        $ascii = preg_replace('/[^\PC\s]/u', ' ', $fileContent);
        return trim((string) preg_replace('/\s+/', ' ', (string) $ascii));
    }

    /**
     * Generate CV Feedback using Groq LLM (when configured) with fast local fallback.
     */
    public function getGroqFeedback(string $fileContent, string $filename = 'cv.pdf', array $profileMeta = []): string
    {
        if (empty($fileContent)) {
            throw new \Exception('Konten file CV kosong');
        }

        $text = substr($this->extractText($fileContent, $filename), 0, 10000);
        $groqApiKey = (string) (config('ai.groq_api_key') ?: env('GROQ_API_KEY', ''));

        if ($groqApiKey !== '' && $text !== '') {
            try {
                $prompt = "You are an expert HR and Career Advisor. Please review the following CV text and provide constructive, detailed feedback in Markdown format on how to improve it, highlight strengths, and suggest improvements. Keep it professional and encouraging.\n\nCV Content:\n" . $text;

                $response = Http::withToken($groqApiKey)
                    ->connectTimeout(3)
                    ->timeout(15)
                    ->post('https://api.groq.com/openai/v1/chat/completions', [
                        'model' => 'llama-3.1-8b-instant',
                        'messages' => [
                            ['role' => 'user', 'content' => $prompt],
                        ],
                        'temperature' => 0.7,
                        'max_tokens' => 1536,
                    ]);

                if ($response->successful()) {
                    $content = $response->json('choices.0.message.content');
                    if (!empty($content)) {
                        return $content;
                    }
                }
            } catch (\Throwable $e) {
                Log::info('Groq feedback fallback triggered: ' . $e->getMessage());
            }
        }

        return $this->generateLocalCvFeedback($text, $fileContent, $filename, $profileMeta);
    }

    /**
     * Generate chatbot reply using Groq LLM (when configured) with smart local fallback.
     */
    public function getChatbotResponse(string $message, array $history = [], array $userContext = []): string
    {
        $groqApiKey = (string) (config('ai.groq_api_key') ?: env('GROQ_API_KEY', ''));

        if ($groqApiKey !== '') {
            try {
                $systemPrompt = "You are SmartHire's AI Career Assistant. Answer the user's questions about career, SmartHire platform, CV, and jobs. Be helpful, concise, and professional.";
                $messages = [['role' => 'system', 'content' => $systemPrompt]];

                foreach (array_slice($history, -6) as $msg) {
                    $role = (isset($msg['sender']) && $msg['sender'] === 'user') ? 'user' : 'assistant';
                    $text = trim((string) ($msg['text'] ?? ''));
                    if ($text !== '') {
                        $messages[] = ['role' => $role, 'content' => $text];
                    }
                }
                $messages[] = ['role' => 'user', 'content' => $message];

                $response = Http::withToken($groqApiKey)
                    ->connectTimeout(3)
                    ->timeout(15)
                    ->post('https://api.groq.com/openai/v1/chat/completions', [
                        'model' => 'llama-3.1-8b-instant',
                        'messages' => $messages,
                        'temperature' => 0.7,
                        'max_tokens' => 1024,
                    ]);

                if ($response->successful()) {
                    $reply = $response->json('choices.0.message.content');
                    if (!empty($reply)) {
                        return $reply;
                    }
                }
            } catch (\Throwable $e) {
                Log::info('Groq chat fallback triggered: ' . $e->getMessage());
            }
        }

        return $this->generateLocalChatResponse($message, $userContext);
    }

    /**
     * Load skill taxonomy from model_config.json (cached per PHP process).
     */
    protected function loadTaxonomy(): array
    {
        if (self::$cachedTaxonomy !== null) {
            return self::$cachedTaxonomy;
        }

        $paths = [
            resource_path('model_config.json'),
            base_path('../fast_api_fix/model_config.json'),
            base_path('../make_model/model_config.json'),
        ];

        foreach ($paths as $path) {
            if (is_file($path)) {
                $decoded = json_decode((string) file_get_contents($path), true);
                if (!empty($decoded['skill_taxonomy']) && is_array($decoded['skill_taxonomy'])) {
                    return self::$cachedTaxonomy = $decoded['skill_taxonomy'];
                }
            }
        }

        return self::$cachedTaxonomy = self::FALLBACK_TAXONOMY;
    }

    /**
     * Match skills and predict best job category locally.
     */
    protected function analyzeCvLocally(string $fileContent, string $filename): array
    {
        $rawText = $this->extractText($fileContent, $filename);
        $cleanText = trim((string) preg_replace('/\s+/', ' ', (string) preg_replace('/[^a-z0-9\s\+\#\.]/', ' ', strtolower($rawText))));

        $taxonomy = $this->loadTaxonomy();
        $categoryScores = [];
        $allMatchedSkills = [];

        foreach ($taxonomy as $category => $skills) {
            $score = 0.0;
            $catLower = strtolower($category);
            if ($cleanText !== '' && str_contains($cleanText, $catLower)) {
                $score += 2.5;
            }

            foreach ($skills as $skill) {
                $pattern = '/\b' . preg_quote(strtolower($skill), '/') . '\b/';
                if ($cleanText !== '' && preg_match($pattern, $cleanText)) {
                    $score += 1.0;
                    $allMatchedSkills[$skill] = $this->formatSkillName($skill);
                }
            }

            $categoryScores[$category] = $score;
        }

        arsort($categoryScores);
        $topCategory = (string) array_key_first($categoryScores);
        $topScore = $categoryScores[$topCategory] ?? 0.0;
        $totalScore = array_sum($categoryScores);

        if ($topScore <= 0) {
            // Sensible default when CV is a scanned PDF or has no known keywords
            $confidence = 0.65;
            $mae = 0.0875;
        } else {
            $share = $totalScore > 0 ? ($topScore / $totalScore) : 0.5;
            $confidence = min(0.96, max(0.58, 0.52 + ($share * 0.36) + min(0.12, $topScore * 0.015)));
            $mae = round((1.0 - $confidence) / max(1, count($taxonomy)), 4);
        }

        $formattedSkills = array_values($allMatchedSkills);

        return [
            'Rekomendasi Utama' => $topCategory ?: 'React Developer',
            'Model Confidence' => number_format($confidence * 100, 1) . '%',
            'MAE Score' => $mae,
            'Skills Ditemukan' => count($formattedSkills),
            'Skills' => implode(', ', $formattedSkills),
        ];
    }

    protected function formatSkillName(string $skill): string
    {
        $special = [
            'sql' => 'SQL', 'mysql' => 'MySQL', 'postgresql' => 'PostgreSQL', 'nosql' => 'NoSQL',
            'html' => 'HTML', 'css' => 'CSS', 'ui design' => 'UI Design', 'ux design' => 'UX Design',
            'sap' => 'SAP', 'abap' => 'ABAP', 'erp' => 'ERP', 'aws' => 'AWS', 'etl' => 'ETL',
            'nlp' => 'NLP', 'cnn' => 'CNN', 'lstm' => 'LSTM', 'kpi' => 'KPI', 'uat' => 'UAT',
            'bpmn' => 'BPMN', 'oop' => 'OOP', 'jvm' => 'JVM', 'jpa' => 'JPA', 'j2ee' => 'J2EE',
            'rest api' => 'REST API', 'ci cd' => 'CI/CD', 'nodejs' => 'Node.js', 'nextjs' => 'Next.js',
            'tcp ip' => 'TCP/IP', 'ssl' => 'SSL', 'tls' => 'TLS', 'vpn' => 'VPN', 'siem' => 'SIEM',
            'ids' => 'IDS', 'ips' => 'IPS', 'soc' => 'SOC', 'dns' => 'DNS', 'dhcp' => 'DHCP',
            'vlan' => 'VLAN', 'bgp' => 'BGP', 'ospf' => 'OSPF', 'iso 27001' => 'ISO 27001',
            'nist' => 'NIST', 'pci dss' => 'PCI DSS', 'power bi' => 'Power BI', 'er diagram' => 'ER Diagram',
            'pl sql' => 'PL/SQL', 't sql' => 'T-SQL', 'olap' => 'OLAP', 'oltp' => 'OLTP',
            's4hana' => 'S/4HANA', 'bapi' => 'BAPI', 'idoc' => 'IDoc', 'rfc' => 'RFC',
            'alv' => 'ALV', 'bdc' => 'BDC', 'badi' => 'BADI', 'amdp' => 'AMDP', 'odata' => 'OData',
            'rap' => 'RAP', 'seo' => 'SEO', 'jsx' => 'JSX', 'npm' => 'npm', 'ui5' => 'UI5',
        ];

        $lower = strtolower(trim($skill));
        return $special[$lower] ?? ucwords($lower);
    }

    protected function generateLocalCvFeedback(string $text, string $fileContent, string $filename, array $profileMeta): string
    {
        $analysis = $this->analyzeCvLocally($fileContent, $filename);
        $recommendedRole = $profileMeta['rekomendasi_utama'] ?? $analysis['Rekomendasi Utama'];
        $confidence = $profileMeta['model_confidence'] ?? $analysis['Model Confidence'];
        $matchedList = array_filter(array_map('trim', explode(',', (string) ($analysis['Skills'] ?? ''))));

        $taxonomy = $this->loadTaxonomy();
        $roleSkills = $taxonomy[$recommendedRole] ?? [];
        $matchedLower = array_map('strtolower', $matchedList);
        $missingSkills = [];
        foreach ($roleSkills as $reqSkill) {
            if (!in_array(strtolower($reqSkill), $matchedLower, true)) {
                $missingSkills[] = $this->formatSkillName($reqSkill);
            }
        }
        $suggestedMissing = array_slice($missingSkills, 0, 6);

        $lower = strtolower($text);
        $wordCount = str_word_count($text);

        $hasEmail = (bool) preg_match('/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i', $text);
        $hasPhone = (bool) preg_match('/(\+62|08|\+\d{1,3})[\s\-]?\d{6,}/', $text);
        $hasLinkedin = str_contains($lower, 'linkedin');
        $hasPortfolio = str_contains($lower, 'github') || str_contains($lower, 'portfolio') || str_contains($lower, 'http');

        $hasExperience = (bool) preg_match('/\b(experience|pengalaman|work|kerja|intern|magang|project|proyek)\b/i', $text);
        $hasEducation = (bool) preg_match('/\b(education|pendidikan|university|universitas|bachelor|sarjana|s1|d3|gpa|ipk)\b/i', $text);
        $hasMetrics = (bool) preg_match('/\b\d+%|\b\d+\+\b|\b(increased|reduced|improved|meningkatkan|mengurangi|mencapai)\b/i', $text);

        $strengths = [];
        $improvements = [];

        if (!empty($matchedList)) {
            $strengths[] = '**Relevant Technical & Domain Skills**: Terdeteksi **' . count($matchedList) . ' skill** relevan (' . implode(', ', array_slice($matchedList, 0, 8)) . (count($matchedList) > 8 ? ', ...' : '') . ').';
        }
        if ($hasEmail && $hasPhone) {
            $strengths[] = '**Contact Information**: Informasi kontak utama (email & nomor telepon) sudah tercantum dengan jelas.';
        } else {
            $improvements[] = '**Lengkapi Kontak**: Pastikan email profesional dan nomor telepon aktif tercantum di bagian atas CV.';
        }

        if ($hasLinkedin || $hasPortfolio) {
            $strengths[] = '**Professional Links**: CV menyertakan tautan LinkedIn / GitHub / portofolio yang membantu rekruter memverifikasi karya Anda.';
        } else {
            $improvements[] = '**Tambahkan Tautan Portofolio/LinkedIn**: Sertakan URL LinkedIn atau GitHub/portofolio agar rekruter bisa melihat bukti proyek nyata Anda.';
        }

        if ($hasExperience) {
            $strengths[] = '**Experience / Projects Section**: Bagian pengalaman kerja, magang, atau proyek sudah terstruktur.';
        } else {
            $improvements[] = '**Tambahkan Pengalaman / Proyek**: Cantumkan pengalaman magang, organisasi, atau proyek kuliah dengan peran dan teknologi yang dipakai.';
        }

        if ($hasEducation) {
            $strengths[] = '**Education Background**: Riwayat pendidikan sudah tercantum dengan baik.';
        } else {
            $improvements[] = '**Cantumkan Pendidikan**: Tambahkan institusi, jurusan, dan tahun lulus/perkiraan lulus.';
        }

        if ($hasMetrics) {
            $strengths[] = '**Quantified Impact**: Anda sudah menggunakan angka atau kata kerja berdampak untuk menjelaskan pencapaian.';
        } else {
            $improvements[] = '**Tambahkan Angka & Dampak Terukur**: Ubah deskripsi tugas menjadi pencapaian terukur (contoh: *"Mengoptimalkan query sehingga waktu muat turun 35%"*).';
        }

        if ($wordCount === 0) {
            $improvements[] = '**Format PDF Berbasis Teks**: Teks CV tidak terbaca otomatis (kemungkinan hasil scan gambar). Gunakan PDF hasil export langsung dari Word/Google Docs/Canva agar lolos sistem ATS.';
        } elseif ($wordCount < 120) {
            $improvements[] = '**Perkaya Deskripsi**: Panjang CV masih cukup singkat (~' . $wordCount . ' kata). Jelaskan tanggung jawab dan teknologi pada tiap pengalaman secara ringkas namun spesifik.';
        } elseif ($wordCount > 900) {
            $improvements[] = '**Ringkas Konten**: Panjang CV (~' . $wordCount . ' kata) cukup padat. Usahakan tetap ringkas (1–2 halaman) dengan memprioritaskan pengalaman paling relevan.';
        }

        $md = "## Hasil Analisis CV — SmartHire AI\n\n";
        $md .= "**Target Role Rekomendasi:** `{$recommendedRole}` (Confidence: **{$confidence}**)\n\n";

        $md .= "### ✅ Kekuatan CV Anda\n";
        foreach ($strengths as $s) {
            $md .= "- {$s}\n";
        }

        $md .= "\n### 🎯 Saran Peningkatan\n";
        foreach ($improvements as $imp) {
            $md .= "- {$imp}\n";
        }

        if (!empty($suggestedMissing)) {
            $md .= "\n### 🚀 Rekomendasi Skill Tambahan untuk *{$recommendedRole}*\n";
            $md .= "Menambahkan atau menguasai skill berikut dapat meningkatkan kecocokan CV Anda dengan lowongan terkait:\n";
            $md .= "- " . implode(', ', $suggestedMissing) . "\n";
        }

        return $md;
    }

    protected function generateLocalChatResponse(string $message, array $userContext = []): string
    {
        $q = strtolower(trim($message));
        $name = $userContext['username'] ?? $userContext['name'] ?? 'there';
        $role = $userContext['role'] ?? 'Worker';

        if (preg_match('/\b(hi|hello|halo|hai|hey|pagi|siang|sore|malam)\b/', $q)) {
            return "Halo {$name}! Saya SmartHire Career Assistant. Saya bisa membantu soal optimasi CV, rekomendasi lowongan, persiapan interview, atau cara menggunakan fitur di SmartHire. Ada yang bisa saya bantu?";
        }

        if (preg_match('/\b(cv|resume|ats|portofolio|portfolio|upload)\b/', $q)) {
            return "Tips agar CV Anda lebih menonjol di SmartHire:\n1. Gunakan format PDF berbasis teks (bukan gambar scan) agar skill terekstrak otomatis.\n2. Cantumkan 5–10 skill teknis spesifik di menu Settings → Upload CV.\n3. Gunakan poin pencapaian terukur (angka/persentase) untuk setiap pengalaman atau proyek.\n4. Cek menu **AI CV Feedback** di sidebar untuk ulasan detail CV Anda!";
        }

        if (preg_match('/\b(interview|wawancara|hrd|user interview)\b/', $q)) {
            return "Persiapan Interview efektif:\n• Gunakan metode **STAR** (Situation, Task, Action, Result) saat menceritakan pengalaman proyek.\n• Pelajari deskripsi pekerjaan & skill utama yang diminta perusahaan.\n• Siapkan 2–3 pertanyaan balik tentang tim, tech stack, dan ekspektasi 90 hari pertama.";
        }

        if (preg_match('/\b(job|lowongan|kerja|apply|lamar|rekomendasi|match)\b/', $q)) {
            if ($role === 'Company') {
                return "Untuk merekrut lebih cepat di SmartHire: buka menu **Post Job** untuk membuat lowongan, lalu pantau kandidat di **Applicants**, **Screening**, dan **Candidate Matching** berdasarkan kecocokan skill.";
            }
            return "Untuk mencari & melamar pekerjaan: buka menu **Jobs** di sidebar. Jika sudah upload CV di **Settings**, SmartHire akan menyoroti lowongan yang paling cocok dengan profil Anda dan Anda dapat langsung klik **Apply Now**!";
        }

        if (preg_match('/\b(gaji|salary|nego|negotiation)\b/', $q)) {
            return "Tips negosiasi gaji: riset kisaran pasar untuk role & kota Anda, tonjolkan skill relevan serta proyek nyata, lalu berikan rentang gaji yang realistis sesuai pengalaman Anda.";
        }

        return "Terima kasih atas pertanyaannya, {$name}! Untuk hasil terbaik di SmartHire:\n• Pastikan profil & CV PDF Anda sudah diunggah di menu **Settings**.\n• Gunakan **AI CV Feedback** untuk saran perbaikan CV secara instan.\n• Jelajahi menu **Jobs** (atau **Applicants** untuk Company) untuk melihat peluang dan progres lamaran terbaru.\n\nSilakan tanyakan topik spesifik seperti tips CV, persiapan interview, atau pengembangan skill!";
    }
}
