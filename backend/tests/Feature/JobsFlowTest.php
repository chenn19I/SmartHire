<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class JobsFlowTest extends TestCase
{
    use RefreshDatabase;

    private function createCompanyUser(): User
    {
        $user = User::create([
            'username' => 'acme_hr',
            'email' => 'hr@acme.test',
            'password' => Hash::make('password123'),
            'role' => 'Company',
        ]);

        $user->companyProfile()->create([
            'pic_name' => 'Rina Wijaya',
            'username' => 'acme_hr',
            'company_name' => 'PT Acme Indonesia',
        ]);

        return $user;
    }

    public function test_company_can_create_update_and_publish_job(): void
    {
        $companyUser = $this->createCompanyUser();
        Sanctum::actingAs($companyUser);

        $createRes = $this->postJson('/api/jobs/new', [
            'job_title' => 'FullStack Dev',
            'kategori' => 'React Developer',
            'location' => 'Jakarta Selatan',
            'job_type' => 'Full-time',
            'experience_level' => 'Fresh Graduate',
            'salary' => 8000000,
            'job_description' => 'Membangun aplikasi web modern bersama tim engineering kami.',
            'status' => 'Published',
            'skills' => ['React', 'Laravel'],
            'requirements' => ['Menguasai TypeScript dan REST API'],
        ]);

        $createRes->assertCreated()
            ->assertJsonPath('status', true)
            ->assertJsonPath('data.job_title', 'FullStack Dev')
            ->assertJsonPath('data.status', 'Published');

        $jobId = $createRes->json('data.id');

        $updateRes = $this->putJson("/api/jobs/{$jobId}", [
            'job_title' => 'FullStack Engineer',
            'kategori' => 'React Developer',
            'location' => 'Remote (Indonesia)',
            'job_type' => 'Kontrak',
            'experience_level' => 'Entry Level',
            'salary' => 10000000,
            'job_description' => 'Mengembangkan sistem frontend dan backend berskala produksi.',
            'status' => 'Published',
            'skills' => ['React', 'PostgreSQL'],
            'requirements' => ['Pengalaman REST API'],
        ]);

        $updateRes->assertOk()
            ->assertJsonPath('status', true)
            ->assertJsonPath('data.job_title', 'FullStack Engineer');
    }

    public function test_company_can_save_draft_job_without_skills_and_rejects_int32_overflow(): void
    {
        $companyUser = $this->createCompanyUser();
        Sanctum::actingAs($companyUser);

        $draftRes = $this->postJson('/api/jobs/new', [
            'job_title' => 'Draft Engineer',
            'kategori' => 'Java Developer',
            'location' => 'Bandung',
            'job_type' => 'Full-time',
            'experience_level' => 'Fresh Graduate',
            'salary' => 0,
            'job_description' => '',
            'status' => 'Draft',
            'skills' => [],
            'requirements' => [],
        ]);

        $draftRes->assertCreated()
            ->assertJsonPath('status', true)
            ->assertJsonPath('data.status', 'Draft');

        $overflowRes = $this->postJson('/api/jobs/new', [
            'job_title' => 'Overflow Salary',
            'kategori' => 'Java Developer',
            'location' => 'Bandung',
            'job_type' => 'Full-time',
            'experience_level' => 'Fresh Graduate',
            'salary' => 9999999999,
            'job_description' => 'Deskripsi pekerjaan yang cukup panjang untuk validasi.',
            'status' => 'Published',
            'skills' => ['Java'],
            'requirements' => [],
        ]);

        $overflowRes->assertStatus(422)
            ->assertJsonPath('status', false);
    }

    public function test_worker_cannot_create_job(): void
    {
        $worker = User::create([
            'username' => 'worker_test',
            'email' => 'worker@acme.test',
            'password' => Hash::make('password123'),
            'role' => 'Worker',
        ]);
        Sanctum::actingAs($worker);

        $res = $this->postJson('/api/jobs/new', [
            'job_title' => 'Unauthorized Job',
        ]);

        $res->assertForbidden();
    }
}
