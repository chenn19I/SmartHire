<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_worker_registration_creates_profile_and_returns_bootstrap(): void
    {
        $response = $this->postJson('/api/users/new', [
            'username' => 'Dryn08',
            'full_name' => 'Stefanus Adrian Kurniawan',
            'email' => 'stefanus080806@gmail.com',
            'password' => 'password123',
            'role' => 'Worker',
        ]);

        $response->assertCreated()
            ->assertJsonPath('status', true)
            ->assertJsonPath('user.role', 'Worker')
            ->assertJsonPath('user.worker_profile.full_name', 'Stefanus Adrian Kurniawan')
            ->assertJsonPath('bootstrap.applications', [])
            ->assertJsonPath('bootstrap.unread_count', 0)
            ->assertJsonStructure(['token', 'user', 'bootstrap' => ['user', 'worker_profile', 'jobs', 'applications', 'notifications', 'unread_count']]);

        $this->assertDatabaseHas('users', [
            'email' => 'stefanus080806@gmail.com',
            'role' => 'Worker',
        ]);
        $this->assertDatabaseHas('worker_profiles', [
            'username' => 'Dryn08',
            'full_name' => 'Stefanus Adrian Kurniawan',
        ]);
    }

    public function test_company_registration_creates_profile_and_returns_bootstrap(): void
    {
        $response = $this->postJson('/api/users/new', [
            'username' => 'acme_hr',
            'pic_name' => 'Rina Wijaya',
            'company_name' => 'PT Acme Indonesia',
            'email' => 'hr@acme.test',
            'password' => 'password123',
            'role' => 'Company',
        ]);

        $response->assertCreated()
            ->assertJsonPath('status', true)
            ->assertJsonPath('user.role', 'Company')
            ->assertJsonPath('user.company_profile.company_name', 'PT Acme Indonesia')
            ->assertJsonStructure(['token', 'user', 'bootstrap' => ['user', 'company_profile', 'jobs', 'applications', 'notifications', 'unread_count']]);
    }

    public function test_login_returns_token_and_bootstrap_payload(): void
    {
        $user = User::create([
            'username' => 'worker1',
            'email' => 'worker1@example.com',
            'password' => Hash::make('password123'),
            'role' => 'Worker',
        ]);
        $user->workerProfile()->create([
            'full_name' => 'Worker One',
            'username' => 'worker1',
        ]);

        $response = $this->postJson('/api/login', [
            'email' => 'worker1@example.com',
            'password' => 'password123',
        ]);

        $response->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('user.email', 'worker1@example.com')
            ->assertJsonPath('bootstrap.worker_profile.full_name', 'Worker One')
            ->assertJsonStructure(['token', 'user', 'bootstrap' => ['user', 'worker_profile', 'jobs', 'applications', 'notifications', 'unread_count']]);
    }
}
