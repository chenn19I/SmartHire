<?php

namespace Database\Seeders;

use App\Models\Applications;
use App\Models\CompanyProfiles;
use App\Models\Jobs;
use App\Models\Skills;
use App\Models\User;
use App\Models\WorkerEducations;
use App\Models\WorkerExperiences;
use App\Models\WorkerProfiles;
use App\Models\WorkerSkills;
use App\Notifications\GeneralNotification;
use App\Services\AiService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Demo Company Account
        $companyUser = User::firstOrCreate(
            ['email' => 'company@smarthire.id'],
            [
                'username' => 'digitalnusantara',
                'password' => Hash::make('password123'),
                'role' => 'Company',
                'email_verified_at' => now(),
            ]
        );

        $companyProfile = CompanyProfiles::firstOrCreate(
            ['user_id' => $companyUser->id],
            [
                'pic_name' => 'Rina Wijaya',
                'username' => 'digitalnusantara',
                'company_name' => 'PT Digital Nusantara',
                'phone_number' => '+628123456789',
                'company_website' => 'https://digitalnusantara.id',
                'company_size' => 51,
            ]
        );

        // Demo Worker Account (with valid sample PDF CV on public disk)
        $workerUser = User::firstOrCreate(
            ['email' => 'worker@smarthire.id'],
            [
                'username' => 'budisantoso',
                'password' => Hash::make('password123'),
                'role' => 'Worker',
                'email_verified_at' => now(),
            ]
        );

        $sampleCvPath = 'cv_files/demo_worker_cv.pdf';
        if (AiService::readStoredFile($sampleCvPath) === null) {
            AiService::putStoredFile($sampleCvPath, $this->buildSamplePdf(
                "Budi Santoso - Frontend & React Developer\n" .
                "Email: worker@smarthire.id | Phone: +628112233445 | LinkedIn: linkedin.com/in/budisantoso\n" .
                "Summary: Fresh graduate Informatics engineer focused on React, TypeScript, Tailwind CSS, and REST APIs.\n" .
                "Skills: React, JavaScript, TypeScript, HTML, CSS, Tailwind, Git, Vite, REST API, SQL\n" .
                "Experience: Frontend Intern at Studio Karya (2025) - Built responsive React dashboards and improved load speed by 40%.\n" .
                "Education: S1 Informatics Engineering, GPA 3.75"
            ), 'application/pdf');
        }

        $workerProfile = WorkerProfiles::firstOrCreate(
            ['user_id' => $workerUser->id],
            [
                'full_name' => 'Budi Santoso',
                'username' => 'budisantoso',
                'phone_number' => '+628112233445',
                'gender' => 'Male',
                'city' => 'Jakarta Selatan',
                'country' => 'Indonesia',
                'cv' => $sampleCvPath,
                'cv_file' => $sampleCvPath,
                'bio' => 'Fresh graduate Informatics engineer passionate about building fast, accessible React & TypeScript web apps.',
                'linkedin_profile' => 'https://linkedin.com/in/budisantoso',
                'portofolio_url' => 'https://github.com/budisantoso',
                'rekomendasi_utama' => 'React Developer',
                'model_confidence' => '91.4%',
                'mae_score' => 0.0108,
                'skills_ditemukan' => 8,
            ]
        );

        foreach (['React', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'Tailwind', 'Git', 'REST API'] as $skillName) {
            $skill = Skills::firstOrCreate(['skill_name' => $skillName]);
            WorkerSkills::firstOrCreate(
                ['worker_profile_id' => $workerProfile->id, 'skill_id' => $skill->id],
                ['level' => 'Intermediate', 'years_of_experience' => 1]
            );
        }

        if ($workerProfile->workerExperiences()->count() === 0) {
            WorkerExperiences::create([
                'worker_profile_id' => $workerProfile->id,
                'company_name' => 'Studio Karya Digital',
                'position' => 'Frontend Developer Intern',
                'start_date' => '2025-02-01',
                'end_date' => '2025-08-31',
                'is_current' => false,
                'description' => 'Membangun dashboard analytics dengan React, TypeScript, dan Tailwind CSS serta memangkas waktu muat halaman hingga 40%.',
            ]);
        }

        if ($workerProfile->workerEducations()->count() === 0) {
            WorkerEducations::create([
                'worker_profile_id' => $workerProfile->id,
                'institution' => 'Universitas Indonesia',
                'degree' => 'S1',
                'field_of_study' => 'Teknik Informatika',
                'start_year' => 2021,
                'end_year' => 2025,
            ]);
        }

        if (Jobs::count() === 0) {
            $seedJobs = [
                [
                    'job_title' => 'Junior Frontend React Developer',
                    'kategori' => 'React Developer',
                    'location' => 'Jakarta Selatan',
                    'job_type' => 'Full-time',
                    'experience_level' => 'Fresh Graduate',
                    'salary' => 7500000,
                    'status' => 'Published',
                    'job_description' => 'Membangun antarmuka web modern dengan React, TypeScript, dan Tailwind CSS bersama tim produk Digital Nusantara.',
                    'skills' => ['React', 'TypeScript', 'JavaScript', 'Tailwind', 'Git'],
                    'requirements' => ['S1 Informatika atau pengalaman setara', 'Memahami React Hooks & REST API'],
                ],
                [
                    'job_title' => 'Data Analyst / Data Science Intern',
                    'kategori' => 'Data Science',
                    'location' => 'Bandung',
                    'job_type' => 'Internship',
                    'experience_level' => 'Fresh Graduate',
                    'salary' => 4500000,
                    'status' => 'Published',
                    'job_description' => 'Mengolah data produk dan membangun model prediktif menggunakan Python, Pandas, dan visualisasi dashboard.',
                    'skills' => ['Python', 'SQL', 'Pandas', 'Data Analysis', 'Machine Learning'],
                    'requirements' => ['Menguasai Python dan SQL dasar', 'Tertarik pada analitik data'],
                ],
                [
                    'job_title' => 'UI/UX Web Designer',
                    'kategori' => 'Web Designing',
                    'location' => 'Remote (Indonesia)',
                    'job_type' => 'Full-time',
                    'experience_level' => 'Entry Level',
                    'salary' => 8000000,
                    'status' => 'Published',
                    'job_description' => 'Merancang wireframe, prototype interaktif, dan design system aplikasi web di Figma secara kolaboratif.',
                    'skills' => ['Figma', 'UI Design', 'UX Design', 'Wireframe', 'Prototype'],
                    'requirements' => ['Portofolio desain UI/UX web atau mobile', 'Menguasai Figma dan prinsip responsive design'],
                ],
                [
                    'job_title' => 'Business Analyst Junior',
                    'kategori' => 'Business Analyst',
                    'location' => 'Jakarta Pusat',
                    'job_type' => 'Full-time',
                    'experience_level' => 'Entry Level',
                    'salary' => 8500000,
                    'status' => 'Published',
                    'job_description' => 'Mengumpulkan kebutuhan bisnis, menyusun user story, dan mendampingi proses UAT bersama tim engineering.',
                    'skills' => ['Requirements', 'Agile', 'Scrum', 'Jira', 'SQL'],
                    'requirements' => ['Komunikasi analitis yang kuat', 'Terbiasa dengan dokumentasi PRD/BPMN'],
                ],
                [
                    'job_title' => 'Backend Java Spring Developer (Draft)',
                    'kategori' => 'Java Developer',
                    'location' => 'Surabaya',
                    'job_type' => 'Kontrak',
                    'experience_level' => 'Mid Level',
                    'salary' => 12000000,
                    'status' => 'Draft',
                    'job_description' => 'Draft lowongan untuk pengembangan microservices backend menggunakan Java Spring Boot dan PostgreSQL.',
                    'skills' => ['Java', 'Spring Boot', 'PostgreSQL', 'REST API'],
                    'requirements' => ['Pengalaman minimal 2 tahun dengan Spring Boot'],
                ],
            ];

            $createdJobs = [];
            foreach ($seedJobs as $item) {
                $job = Jobs::create([
                    'company_profiles_id' => $companyProfile->id,
                    'job_title' => $item['job_title'],
                    'kategori' => $item['kategori'],
                    'location' => $item['location'],
                    'job_type' => $item['job_type'],
                    'experience_level' => $item['experience_level'],
                    'salary' => $item['salary'],
                    'job_description' => $item['job_description'],
                    'status' => $item['status'],
                ]);

                $skillIds = [];
                foreach ($item['skills'] as $s) {
                    $skillIds[] = Skills::firstOrCreate(['skill_name' => $s])->id;
                }
                $job->skills()->attach($skillIds);

                foreach ($item['requirements'] as $req) {
                    $job->requirements()->create(['requirement_text' => $req]);
                }

                $createdJobs[] = $job;
            }

            if (!empty($createdJobs[0])) {
                Applications::firstOrCreate(
                    ['worker_profile_id' => $workerProfile->id, 'job_id' => $createdJobs[0]->id],
                    [
                        'status' => 'Screening',
                        'matching_score' => 92,
                        'cv_snapshot' => $sampleCvPath,
                        'applied_at' => now()->subDays(2),
                        'reviewed_at' => now()->subDay(),
                    ]
                );

                $workerUser->notify(new GeneralNotification([
                    'title' => 'Application in Screening',
                    'message' => 'PT Digital Nusantara moved your application for Junior Frontend React Developer to Screening.',
                    'type' => 'status',
                    'url' => '/graduate/applications',
                ]));

                $companyUser->notify(new GeneralNotification([
                    'title' => 'New Candidate Applied',
                    'message' => 'Budi Santoso applied for Junior Frontend React Developer (92% match).',
                    'type' => 'application',
                    'url' => '/company/applicants',
                ]));
            }
        }
    }

    /**
     * Build a minimal valid PDF containing readable text for demo CV preview & feedback.
     */
    protected function buildSamplePdf(string $text): string
    {
        $lines = explode("\n", $text);
        $stream = "BT\n/F1 11 Tf\n50 750 Td\n16 TL\n";
        foreach ($lines as $idx => $line) {
            $escaped = str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], $line);
            $stream .= ($idx === 0 ? "({$escaped}) Tj\n" : "T* ({$escaped}) Tj\n");
        }
        $stream .= "ET";

        $objects = [
            1 => "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
            2 => "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
            3 => "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n",
            4 => "4 0 obj << /Length " . strlen($stream) . " >> stream\n{$stream}\nendstream endobj\n",
            5 => "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n",
        ];

        $pdf = "%PDF-1.4\n";
        $offsets = [0];
        foreach ($objects as $obj) {
            $offsets[] = strlen($pdf);
            $pdf .= $obj;
        }
        $xrefPos = strlen($pdf);
        $pdf .= "xref\n0 " . (count($objects) + 1) . "\n0000000000 65535 f \n";
        for ($i = 1; $i <= count($objects); $i++) {
            $pdf .= sprintf("%010d 00000 n \n", $offsets[$i]);
        }
        $pdf .= "trailer << /Size " . (count($objects) + 1) . " /Root 1 0 R >>\nstartxref\n{$xrefPos}\n%%EOF";

        return $pdf;
    }
}
