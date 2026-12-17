<?php

namespace App\Http\Controllers;

use App\Models\Applications;
use App\Models\CompanyProfiles;
use App\Models\Jobs;
use App\Models\User;
use App\Models\WorkerProfiles;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $rules = [
            'email' => ['required', 'string', 'email', 'unique:users,email'],
            'password' => 'required|string|min:8',
            'username' => ['required', 'string', 'max:255'],
            'role' => 'required|in:Worker,Company',
            'full_name' => 'nullable|string|max:100',
            'pic_name' => 'nullable|string|max:100',
            'company_name' => 'nullable|string|max:100',
        ];

        if ($request->input('role') === 'Company') {
            $rules['username'][] = 'unique:company_profiles,username';
        }

        $validator = Validator::make($request->all(), $rules);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => $validator->errors()->first() ?: 'Validasi error',
                'errors' => $validator->errors(),
            ], 422);
        }

        [$user, $workerProfile, $companyProfile] = DB::transaction(function () use ($request) {
            $user = User::create([
                'username' => $request->username,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'role' => $request->role,
            ]);

            $companyProfile = null;
            $workerProfile = null;

            if ($user->role === 'Company') {
                $companyProfile = CompanyProfiles::create([
                    'user_id' => $user->id,
                    'pic_name' => $request->input('pic_name') ?: $request->username,
                    'username' => $request->username,
                    'company_name' => $request->input('company_name') ?: $request->username,
                    'phone_number' => null,
                    'company_website' => null,
                    'company_size' => null,
                    'logo' => null,
                ]);
            }

            if ($user->role === 'Worker') {
                $workerProfile = WorkerProfiles::create([
                    'user_id' => $user->id,
                    'full_name' => $request->input('full_name') ?: $request->username,
                    'username' => $request->username,
                    'phone_number' => null,
                    'date_of_birth' => null,
                    'gender' => null,
                    'city' => null,
                    'country' => null,
                    'cv' => null,
                    'cv_file' => null,
                    'bio' => null,
                    'profile_photo' => null,
                    'linkedin_profile' => null,
                    'portofolio_url' => null,
                ]);
                $workerProfile->setRelation('workerSkills', collect());
                $workerProfile->setRelation('workerExperiences', collect());
                $workerProfile->setRelation('workerEducations', collect());
            }

            return [$user, $workerProfile, $companyProfile];
        });

        event(new Registered($user));

        if ($user->role === 'Company') {
            $user->setRelation('companyProfile', $companyProfile);
        } else {
            $user->setRelation('workerProfile', $workerProfile);
        }
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'status' => true,
            'message' => 'Registrasi Berhasil!',
            'data' => $user,
            'user' => $user,
            'token' => $token,
            'bootstrap' => [
                'user' => $user,
                'worker_profile' => $workerProfile,
                'company_profile' => $companyProfile,
                'jobs' => $this->fetchVisibleJobs($user, $companyProfile),
                'applications' => [],
                'notifications' => [],
                'unread_count' => 0,
            ],
        ], 201);
    }

    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => $validator->errors()->first() ?: 'Validasi error',
                'errors' => $validator->errors(),
            ], 422);
        }

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'message' => 'Email atau password salah.',
            ], 401);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'status' => 'success',
            'token' => $token,
            'expires_in' => config('sanctum.expiration') ? config('sanctum.expiration') * 60 : null,
            'user' => $user,
            'bootstrap' => $this->buildBootstrapPayload($user),
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Logged out',
        ]);
    }

    /**
     * POST /change-password
     */
    public function changePassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'current_password' => 'required|string',
            'new_password' => 'required|string|min:8|confirmed',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $user = $request->user();
        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json([
                'status' => false,
                'message' => 'Current password is incorrect.',
            ], 422);
        }

        $user->password = Hash::make($request->new_password);
        $user->save();

        return response()->json([
            'status' => true,
            'message' => 'Password updated successfully.',
        ]);
    }

    /**
     * GET /bootstrap
     * Single-request initial data payload for authenticated frontend sessions.
     */
    public function bootstrap(Request $request)
    {
        return response()->json([
            'status' => true,
            ...$this->buildBootstrapPayload($request->user()),
        ]);
    }

    protected function buildBootstrapPayload(User $user): array
    {
        $companyProfile = $user->role === 'Company'
            ? CompanyProfiles::where('user_id', $user->id)->first()
            : null;

        $workerProfile = $user->role === 'Worker'
            ? WorkerProfiles::with(['workerSkills.skill', 'workerExperiences', 'workerEducations'])
                ->where('user_id', $user->id)
                ->first()
            : null;

        $jobs = $this->fetchVisibleJobs($user, $companyProfile);

        $applications = [];
        if ($user->role === 'Company' && $companyProfile) {
            $applications = Applications::with([
                'workerProfile.workerSkills.skill',
                'workerProfile.workerExperiences',
                'workerProfile.workerEducations',
                'workerProfile.user',
                'job.companyProfile',
            ])
                ->whereHas('job', fn ($q) => $q->where('company_profiles_id', $companyProfile->id))
                ->latest()
                ->get();
        } elseif ($user->role === 'Worker' && $workerProfile) {
            $applications = Applications::with(['job.companyProfile'])
                ->where('worker_profile_id', $workerProfile->id)
                ->latest('applied_at')
                ->get();
        }

        $notifications = $user->notifications()->latest()->take(20)->get();
        $unreadCount = $notifications->count() < 20
            ? $notifications->whereNull('read_at')->count()
            : $user->unreadNotifications()->count();

        return [
            'user' => $user,
            'worker_profile' => $workerProfile,
            'company_profile' => $companyProfile,
            'jobs' => $jobs,
            'applications' => $applications,
            'notifications' => $notifications,
            'unread_count' => $unreadCount,
        ];
    }

    protected function fetchVisibleJobs(User $user, ?CompanyProfiles $companyProfile = null)
    {
        $jobsQuery = Jobs::with(['companyProfile', 'skills', 'requirements'])->latest();
        if ($user->role === 'Company' && $companyProfile) {
            $jobsQuery->where(function ($q) use ($companyProfile) {
                $q->where('status', 'Published')
                    ->orWhere('company_profiles_id', $companyProfile->id);
            });
        } else {
            $jobsQuery->where('status', 'Published');
        }

        return $jobsQuery->get();
    }
}
