<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use App\Models\Skills;
use App\Models\WorkerSkills;
use App\Models\WorkerEducations;
use App\Models\WorkerExperiences;

class CVParserController extends Controller
{
    public function parse(Request $request)
    {
        // 1. Validasi file CV yang diupload dari frontend
        $validator = Validator::make($request->all(), [
            'cv_file' => 'required|mimes:pdf|max:2048',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validasi file gagal',
                'errors' => $validator->errors()
            ], 422);
        }

        // Ambil data worker_profile_id milik user pelamar yang sedang login
        // (Silakan sesuaikan dengan nama relasi di model User kamu, misal: workerProfile)
        $workerProfile = Auth::user()->userProfiles;

        if (!$workerProfile) {
            return response()->json([
                'status' => false,
                'message' => 'Profil pelamar tidak ditemukan. Silakan lengkapi data utama terlebih dahulu.'
            ], 403);
        }

        try {
            /**
                         * 2. LOGIKA LEWAT AI (INTEGRASI UTAMA)
             * Di bagian ini, kamu akan menembak SDK AI pilihanmu dengan mengirimkan file CV.
             * Sebagai contoh backend, mari kita asumsikan respon sukses dari AI menghasilkan 
             * array JSON terstruktur seperti di bawah ini:
             */
            
            // $cvFile = $request->file('cv_file');
            // $aiResponse = $this->aiService->extractCVData($cvFile); // Contoh call service AI

            // CONTOH DATA HASIL PARSING AI (Sesuai dengan kolom tabel database kamu):
            $aiResponse = [
                'skills' => [
                    ['name' => 'Laravel', 'level' => 'Intermediate', 'years_of_experience' => 2],
                    ['name' => 'React Native', 'level' => 'Beginner', 'years_of_experience' => 1]
                ],
                'educations' => [
                    [
                        'institution' => 'Universitas Kristen Duta Wacana',
                        'degree' => 'S1',
                        'field_of_study' => 'Informatika',
                        'start_year' => 2022,
                        'end_year' => 2026
                    ]
                ],
                'experiences' => [
                    [
                        'company_name' => 'Drawink Studio',
                        'position' => 'Fullstack Developer',
                        'start_date' => '2025-01-15',
                        'end_date' => '2025-12-20',
                        'is_current' => 0,
                        'description' => 'Membangun aplikasi internal manajemen toko retail.'
                    ]
                ]
            ];

            // 3. Simpan semua data hasil AI ke database dengan Transaction
            DB::transaction(function () use ($aiResponse, $workerProfile) {
                
                // === A. PROSES SIMPAN SKILLS ===
                foreach ($aiResponse['skills'] as $skillData) {
                    // Standardisasi kapital kata untuk master skill seperti kemarin
                    $lowerName = strtolower(trim($skillData['name']));
                    $cleanSkillName = ucwords($lowerName);

                    // Cek apakah skill sudah ada di master tabel `skills`
                    $masterSkill = Skills::firstOrCreate(
                        ['skill_name' => $cleanSkillName]
                    );

                    // Masukkan ke tabel `worker_skills` sesuai struktur tabelmu
                    WorkerSkills::create([
                        'worker_profile_id' => $workerProfile->id,
                        'skill_id'          => $masterSkill->id,
                        'level'             => $skillData['level'], // Enum: Beginner, Intermediate, dll.
                        'years_of_experience'=> $skillData['years_of_experience'],
                    ]);
                }

                // === B. PROSES SIMPAN EDUCATIONS ===
                foreach ($aiResponse['educations'] as $eduData) {
                    WorkerEducations::create([
                        'worker_profile_id' => $workerProfile->id,
                        'institution'       => $eduData['institution'],
                        'degree'            => $eduData['degree'],
                        'field_of_study'    => $eduData['field_of_study'],
                        'start_year'        => $eduData['start_year'],
                        'end_year'          => $eduData['end_year'],
                    ]);
                }

                // === C. PROSES SIMPAN EXPERIENCES ===
                foreach ($aiResponse['experiences'] as $expData) {
                    WorkerExperiences::create([
                        'worker_profile_id' => $workerProfile->id,
                        'company_name'      => $expData['company_name'],
                        'position'          => $expData['position'],
                        'start_date'        => $expData['start_date'],
                        'end_date'          => $expData['is_current'] ? null : $expData['end_date'],
                        'is_current'        => $expData['is_current'],
                        'description'       => $expData['description'],
                    ]);
                }
            });

            return response()->json([
                'status' => true,
                'message' => 'CV Berhasil Di-parse oleh AI dan data profil telah diperbarui!',
                'data' => [
                    'skills_detected'      => count($aiResponse['skills']),
                    'educations_detected'  => count($aiResponse['educations']),
                    'experiences_detected' => count($aiResponse['experiences']),
                ]
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Terjadi kesalahan sistem saat memproses CV: ' . $e->getMessage()
            ], 500);
        }
    }
}