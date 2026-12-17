<?php

namespace App\Http\Controllers;

use App\Models\Skills;
use App\Models\WorkerProfiles;
use App\Models\WorkerSkills;
use App\Services\AiService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class WorkerProfilesController extends Controller
{
    public function uploadCv(Request $request)
    {
        $request->validate([
            'cv' => 'required|mimes:pdf,doc,docx|max:5120',
        ]);

        $user = Auth::user();
        $workerProfile = WorkerProfiles::firstOrCreate(
            ['user_id' => $user->id],
            [
                'full_name' => $user->username,
                'username' => $user->username,
            ]
        );

        AiService::deleteStoredFile($workerProfile->cv_file ?: $workerProfile->cv);

        $uploadedFile = $request->file('cv');
        $fileContent = $uploadedFile->get();
        $filename = $uploadedFile->getClientOriginalName();
        $path = AiService::storeUploadedFile($uploadedFile, 'cv_files');

        $workerProfile->cv_file = $path;
        $workerProfile->cv = $path;

        $skillNames = $this->applyAiAnalysis($workerProfile, $fileContent, $filename);
        $workerProfile->save();

        $this->syncExtractedSkills($workerProfile->id, $skillNames);
        Cache::forget($this->feedbackCacheKey($workerProfile));

        $workerProfile->load(['workerSkills.skill', 'workerExperiences', 'workerEducations']);

        return response()->json([
            'status' => true,
            'message' => 'CV uploaded successfully',
            'cv' => $path,
            'data' => $workerProfile,
        ]);
    }

    public function removeCv()
    {
        $workerProfile = Auth::user()->workerProfile;
        if (!$workerProfile) {
            return response()->json(['status' => false, 'message' => 'Worker profile not found'], 404);
        }

        $oldPath = $workerProfile->cv_file ?: $workerProfile->cv;
        AiService::deleteStoredFile($oldPath);
        Cache::forget($this->feedbackCacheKey($workerProfile));

        $workerProfile->cv = null;
        $workerProfile->cv_file = null;
        $workerProfile->rekomendasi_utama = null;
        $workerProfile->model_confidence = null;
        $workerProfile->mae_score = null;
        $workerProfile->skills_ditemukan = null;
        $workerProfile->save();

        $workerProfile->load(['workerSkills.skill', 'workerExperiences', 'workerEducations']);

        return response()->json([
            'status' => true,
            'message' => 'CV removed successfully',
            'data' => $workerProfile,
        ]);
    }

    public function cvFeedback(Request $request)
    {
        $workerProfile = Auth::user()->workerProfile;
        $cvPath = $workerProfile?->cv_file ?: $workerProfile?->cv;

        if (!$workerProfile || !$cvPath) {
            return response()->json([
                'status' => false,
                'message' => 'Silakan upload CV terlebih dahulu.',
            ], 404);
        }

        try {
            $cacheKey = $this->feedbackCacheKey($workerProfile);
            if ($request->boolean('refresh')) {
                Cache::forget($cacheKey);
            }

            $feedback = Cache::remember($cacheKey, 1800, function () use ($cvPath, $workerProfile) {
                $fileContent = AiService::readStoredFile($cvPath);
                if (empty($fileContent)) {
                    throw new \Exception('File CV tidak ditemukan di storage. Silakan upload ulang CV Anda.');
                }

                $aiService = new AiService();
                return $aiService->getGroqFeedback($fileContent, basename($cvPath), [
                    'rekomendasi_utama' => $workerProfile->rekomendasi_utama,
                    'model_confidence' => $workerProfile->model_confidence,
                ]);
            });

            return response()->json([
                'status' => true,
                'data' => $feedback,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Gagal mendapatkan feedback: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $user_profile = WorkerProfiles::all();
        return response()->json([
            'status' => true,
            'message' => 'Data profile berhasil ditemukan',
            'data' => $user_profile,
        ]);
    }

    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $user_id = Auth::id();

        if (WorkerProfiles::where('user_id', $user_id)->exists()) {
            return response()->json([
                'status' => false,
                'message' => 'Anda sudah memiliki profil. Gunakan menu update untuk mengubah data.',
            ], 422);
        }

        $data = $request->all();
        $data['user_id'] = $user_id;

        $validator = Validator::make($data, [
            'user_id' => 'required|integer|exists:users,id|unique:worker_profiles,user_id',
            'full_name' => 'nullable|string|max:100',
            'username' => 'nullable|string|max:255',
            'phone_number' => 'nullable|string|max:30',
            'date_of_birth' => 'nullable|date',
            'gender' => 'nullable|in:Male,Female',
            'city' => 'nullable|string|max:50',
            'country' => 'nullable|string|max:50',
            'cv' => 'nullable|file|mimes:pdf,doc,docx|max:5120',
            'bio' => 'nullable|string',
            'profile_photo' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'linkedin_profile' => 'nullable|string|max:255',
            'portofolio_url' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validasi error',
                'errors' => $validator->errors(),
            ], 422);
        }

        $cvPath = null;
        $aiPayload = [];
        $skillNames = [];

        if ($request->hasFile('cv')) {
            $cvFile = $request->file('cv');
            $cvContent = $cvFile->get();
            $cvName = $cvFile->getClientOriginalName();
            $cvPath = AiService::storeUploadedFile($cvFile, 'cv_files');

            $aiRes = $this->runAiSafe($cvContent, $cvName);
            $aiPayload = $aiRes['fields'];
            $skillNames = $aiRes['skills'];
        }

        $photoPath = null;
        if ($request->hasFile('profile_photo')) {
            $photoPath = AiService::storeUploadedFile($request->file('profile_photo'), 'profile_photos');
        }

        $user_profile = DB::transaction(function () use ($cvPath, $photoPath, $request, $user_id, $aiPayload) {
            return WorkerProfiles::create([
                'user_id' => $user_id,
                'full_name' => $request->full_name,
                'username' => $request->username,
                'phone_number' => $request->phone_number,
                'date_of_birth' => $request->date_of_birth,
                'gender' => $request->gender,
                'city' => $request->city,
                'country' => $request->country,
                'cv' => $cvPath,
                'cv_file' => $cvPath,
                'bio' => $request->bio,
                'profile_photo' => $photoPath,
                'linkedin_profile' => $request->linkedin_profile,
                'portofolio_url' => $request->portofolio_url,
                'rekomendasi_utama' => $aiPayload['rekomendasi_utama'] ?? null,
                'model_confidence' => $aiPayload['model_confidence'] ?? null,
                'mae_score' => $aiPayload['mae_score'] ?? null,
                'skills_ditemukan' => $aiPayload['skills_ditemukan'] ?? null,
            ]);
        });

        $this->syncExtractedSkills($user_profile->id, $skillNames);
        $user_profile->load(['workerSkills.skill', 'workerExperiences', 'workerEducations']);

        return response()->json([
            'status' => true,
            'message' => 'Data Profile Berhasil Ditambahkan !',
            'data' => $user_profile,
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show()
    {
        $user_id = Auth::id();
        $profile = WorkerProfiles::with(['workerSkills.skill', 'workerExperiences', 'workerEducations'])
            ->where('user_id', $user_id)
            ->first();

        if (!$profile) {
            return response()->json([
                'status' => false,
                'message' => 'Profile tidak ditemukan',
            ], 404);
        }

        return response()->json([
            'status' => true,
            'data' => $profile,
        ]);
    }

    public function edit(WorkerProfiles $workerProfiles)
    {
        //
    }

    /**
     * Update the specified resource in storage (auto-creates if missing).
     */
    public function update(Request $request)
    {
        $user = Auth::user();
        $user_profile = WorkerProfiles::firstOrCreate(
            ['user_id' => $user->id],
            [
                'full_name' => $user->username,
                'username' => $user->username,
            ]
        );

        $validator = Validator::make($request->all(), [
            'email' => 'nullable|email|unique:users,email,' . $user->id,
            'email_notifications' => 'nullable|boolean',
            'push_notifications' => 'nullable|boolean',
            'public_profile' => 'nullable|boolean',
            'full_name' => 'nullable|string|max:100',
            'username' => 'nullable|string|max:255',
            'phone_number' => 'nullable|string|max:30',
            'date_of_birth' => 'nullable|date',
            'gender' => 'nullable|in:Male,Female',
            'city' => 'nullable|string|max:50',
            'country' => 'nullable|string|max:50',
            'cv' => 'nullable|file|mimes:pdf,doc,docx|max:5120',
            'bio' => 'nullable|string',
            'profile_photo' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'linkedin_profile' => 'nullable|string|max:255',
            'portofolio_url' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => $validator->errors()->first() ?: 'Validasi error',
                'errors' => $validator->errors(),
            ], 422);
        }

        $validatedData = $validator->validated();

        $userUpdates = [];
        if (array_key_exists('email', $validatedData) && !empty($validatedData['email'])) {
            $userUpdates['email'] = $validatedData['email'];
        }
        if (array_key_exists('username', $validatedData) && !empty($validatedData['username'])) {
            $userUpdates['username'] = $validatedData['username'];
        }
        foreach (['email_notifications', 'push_notifications', 'public_profile'] as $prefKey) {
            if ($request->has($prefKey)) {
                $userUpdates[$prefKey] = filter_var($request->input($prefKey), FILTER_VALIDATE_BOOLEAN);
            }
        }
        if (!empty($userUpdates)) {
            $user->update($userUpdates);
        }
        unset($validatedData['email'], $validatedData['email_notifications'], $validatedData['push_notifications'], $validatedData['public_profile']);

        $skillNames = [];
        if ($request->hasFile('cv')) {
            AiService::deleteStoredFile($user_profile->cv_file ?: $user_profile->cv);

            $cvFile = $request->file('cv');
            $cvContent = $cvFile->get();
            $cvName = $cvFile->getClientOriginalName();
            $cvPath = AiService::storeUploadedFile($cvFile, 'cv_files');

            $validatedData['cv_file'] = $cvPath;
            $validatedData['cv'] = $cvPath;

            $aiRes = $this->runAiSafe($cvContent, $cvName);
            $validatedData = array_merge($validatedData, $aiRes['fields']);
            $skillNames = $aiRes['skills'];
        } else {
            unset($validatedData['cv']);
        }

        if ($request->hasFile('profile_photo')) {
            AiService::deleteStoredFile($user_profile->profile_photo ?: $user_profile->avatar);
            $validatedData['profile_photo'] = AiService::storeUploadedFile($request->file('profile_photo'), 'profile_photos');
        } else {
            unset($validatedData['profile_photo']);
        }

        $user_profile->update($validatedData);

        if ($request->hasFile('cv')) {
            Cache::forget($this->feedbackCacheKey($user_profile));
        }

        // Sync manual skills from frontend if provided
        if ($request->has('skills')) {
            $frontendSkills = $request->input('skills');
            if (is_string($frontendSkills)) {
                $frontendSkills = json_decode($frontendSkills, true);
            }
            if (is_array($frontendSkills)) {
                $merged = array_unique(array_filter(array_map('trim', array_merge($frontendSkills, $skillNames))));
                $currentSkillIds = [];
                foreach ($merged as $name) {
                    $skill = Skills::firstOrCreate(['skill_name' => $name]);
                    $currentSkillIds[] = $skill->id;
                    WorkerSkills::firstOrCreate([
                        'worker_profile_id' => $user_profile->id,
                        'skill_id' => $skill->id,
                    ], [
                        'level' => 'Beginner',
                        'years_of_experience' => 0,
                    ]);
                }
                WorkerSkills::where('worker_profile_id', $user_profile->id)
                    ->whereNotIn('skill_id', $currentSkillIds)
                    ->delete();
            }
        } elseif (!empty($skillNames)) {
            $this->syncExtractedSkills($user_profile->id, $skillNames);
        }

        $user_profile->load(['workerSkills.skill', 'workerExperiences', 'workerEducations']);

        return response()->json([
            'status' => true,
            'message' => 'Data Profile Berhasil Diperbarui',
            'data' => $user_profile,
            'user' => $user->fresh(),
        ], 200);
    }

    public function destroy(WorkerProfiles $workerProfiles)
    {
        //
    }

    protected function applyAiAnalysis(WorkerProfiles $profile, string $fileContent, string $filename): array
    {
        $res = $this->runAiSafe($fileContent, $filename);
        $profile->rekomendasi_utama = $res['fields']['rekomendasi_utama'] ?? null;
        $profile->model_confidence = $res['fields']['model_confidence'] ?? null;
        $profile->mae_score = $res['fields']['mae_score'] ?? null;
        $profile->skills_ditemukan = $res['fields']['skills_ditemukan'] ?? null;

        return $res['skills'];
    }

    protected function runAiSafe(string $fileContent, string $filename): array
    {
        try {
            $aiService = new AiService();
            $aiResponse = $aiService->analyzeCv($fileContent, $filename);

            $skills = [];
            if (!empty($aiResponse['Skills'])) {
                $skills = array_values(array_filter(array_map('trim', explode(',', (string) $aiResponse['Skills']))));
            }

            return [
                'fields' => [
                    'rekomendasi_utama' => $aiResponse['Rekomendasi Utama'] ?? null,
                    'model_confidence' => $aiResponse['Model Confidence'] ?? null,
                    'mae_score' => $aiResponse['MAE Score'] ?? null,
                    'skills_ditemukan' => $aiResponse['Skills Ditemukan'] ?? count($skills),
                ],
                'skills' => $skills,
            ];
        } catch (\Throwable $e) {
            Log::warning('Non-fatal AI CV analysis warning: ' . $e->getMessage());
            return ['fields' => [], 'skills' => []];
        }
    }

    protected function syncExtractedSkills(int $workerProfileId, array $skillNames): void
    {
        foreach ($skillNames as $name) {
            $name = trim((string) $name);
            if ($name === '') {
                continue;
            }
            $skill = Skills::firstOrCreate(['skill_name' => $name]);
            WorkerSkills::firstOrCreate([
                'worker_profile_id' => $workerProfileId,
                'skill_id' => $skill->id,
            ], [
                'level' => 'Beginner',
                'years_of_experience' => 0,
            ]);
        }
    }

    protected function feedbackCacheKey(WorkerProfiles $profile): string
    {
        return 'cv_feedback_' . $profile->id . '_' . md5((string) ($profile->cv_file ?: $profile->cv));
    }
}
