<?php

namespace App\Http\Controllers;

use App\Models\Applications;
use App\Models\Jobs;
use App\Notifications\GeneralNotification;
use App\Services\AiService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class ApplicationsController extends Controller
{
    private const VALID_STATUSES = [
        'Applied',
        'Screening',
        'Interview',
        'Test',
        'Rejected',
        'Hired',
        'Offered',
        'Withdrawn',
    ];

    /**
     * GET /applications
     * Company melihat semua lamaran masuk ke job-job miliknya
     */
    public function index()
    {
        $company = Auth::user()->companyProfile;

        if (!$company) {
            return response()->json([
                'status' => false,
                'message' => 'User ini belum memiliki profil perusahaan.',
            ], 403);
        }

        try {
            $jobIds = Jobs::where('company_profiles_id', $company->id)->pluck('id');

            $applications = Applications::with([
                'job.companyProfile',
                'workerProfile.workerSkills.skill',
                'workerProfile.workerExperiences',
                'workerProfile.workerEducations',
                'workerProfile.user',
            ])
                ->whereIn('job_id', $jobIds)
                ->latest()
                ->get();

            return response()->json([
                'status' => true,
                'message' => 'Data lamaran masuk untuk perusahaan Anda berhasil ditemukan',
                'data' => $applications,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Gagal mengambil data lamaran: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function create()
    {
        //
    }

    /**
     * POST /jobs/{id}/apply
     * Worker melamar pekerjaan
     */
    public function store(Request $request, $jobId)
    {
        $job = Jobs::with(['skills', 'companyProfile.user'])->find($jobId);

        if (!$job || $job->status !== 'Published') {
            return response()->json([
                'status' => false,
                'message' => 'Job not found or no longer accepting applications',
            ], 404);
        }

        $workerProfile = Auth::user()->workerProfile?->load('workerSkills.skill');

        if (!$workerProfile) {
            return response()->json([
                'status' => false,
                'message' => 'Worker profile not found',
            ], 404);
        }

        $cvPath = $workerProfile->cv_file ?: $workerProfile->cv;
        if (!$cvPath) {
            return response()->json([
                'status' => false,
                'message' => 'Please upload your CV first in Settings',
            ], 422);
        }

        $alreadyApplied = Applications::where('job_id', $job->id)
            ->where('worker_profile_id', $workerProfile->id)
            ->whereIn('status', ['Applied', 'Screening', 'Interview', 'Test', 'Offered', 'Hired'])
            ->exists();

        if ($alreadyApplied) {
            return response()->json([
                'status' => false,
                'message' => 'You already applied for this job',
            ], 422);
        }

        try {
            $matchScore = $this->computeMatchScore($job, $workerProfile);

            $application = DB::transaction(function () use ($workerProfile, $job, $cvPath, $matchScore) {
                $newPath = $cvPath;
                $cvContent = AiService::readStoredFile($cvPath);

                if ($cvContent !== null) {
                    $extension = pathinfo($cvPath, PATHINFO_EXTENSION) ?: 'pdf';
                    $newFilename = 'job_' . $job->id . '_worker_' . $workerProfile->id . '_' . time() . '.' . $extension;
                    $newPath = AiService::putStoredFile('applied_cvs/' . $newFilename, $cvContent);
                }

                return Applications::create([
                    'job_id' => $job->id,
                    'worker_profile_id' => $workerProfile->id,
                    'status' => 'Applied',
                    'matching_score' => $matchScore,
                    'cv_snapshot' => $newPath,
                    'applied_at' => now(),
                ]);
            });

            // Notify company owner
            $companyUser = $job->companyProfile?->user;
            if ($companyUser) {
                $applicantName = $workerProfile->full_name ?: $workerProfile->username ?: 'A candidate';
                $companyUser->notify(new GeneralNotification([
                    'title' => 'New Application Received',
                    'message' => "{$applicantName} applied for {$job->job_title}",
                    'type' => 'application',
                    'url' => '/company/applicants',
                ]));
            }

            $application->load(['job.companyProfile', 'workerProfile.workerSkills.skill']);

            return response()->json([
                'status' => true,
                'message' => 'Application submitted successfully',
                'data' => $application,
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Failed to apply: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * PUT /applications/{id}/withdraw
     * Worker membatalkan lamaran sendiri
     */
    public function withdraw(Request $request, $id)
    {
        $workerProfile = Auth::user()->workerProfile;

        if (!$workerProfile) {
            return response()->json([
                'status' => false,
                'message' => 'Worker profile not found',
            ], 404);
        }

        $application = Applications::find($id);

        if (!$application) {
            return response()->json([
                'status' => false,
                'message' => 'Application not found or already withdrawn',
            ], 404);
        }

        if ($application->worker_profile_id !== $workerProfile->id) {
            return response()->json([
                'status' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        if ($application->status === 'Hired') {
            return response()->json([
                'status' => false,
                'message' => 'Application already hired and cannot be withdrawn',
            ], 422);
        }

        AiService::deleteStoredFile($application->cv_snapshot);
        $application->delete();

        return response()->json([
            'status' => true,
            'message' => 'Application withdrawn successfully',
            'data' => $application,
        ]);
    }

    /**
     * GET /applications/{id}
     */
    public function show($id)
    {
        $application = $this->findCompanyApplicationOrFail($id);
        $application->load(['job.companyProfile', 'workerProfile.workerSkills.skill']);

        return response()->json([
            'status' => true,
            'message' => 'Detail lamaran berhasil ditemukan',
            'data' => $application,
        ], 200);
    }

    public function edit(Applications $applications)
    {
        //
    }

    public function update(Request $request, Applications $applications)
    {
        //
    }

    /**
     * PUT /applications/{id}/status
     */
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|string|in:' . implode(',', self::VALID_STATUSES),
            'interview_date' => 'nullable|date',
            'interview_time' => 'nullable|string|max:20',
            'interview_notes' => 'nullable|string|max:500',
        ]);

        $application = $this->findCompanyApplicationOrFail($id);
        $this->applyStatusTransition(
            $application,
            $request->status,
            $request->only(['interview_date', 'interview_time', 'interview_notes'])
        );

        return response()->json([
            'status' => true,
            'message' => 'Status lamaran berhasil diubah menjadi ' . $request->status,
            'data' => $application,
        ]);
    }

    /**
     * PUT /applications/bulk-status
     */
    public function bulkUpdateStatus(Request $request)
    {
        $request->validate([
            'app_ids' => 'required|array|min:1',
            'app_ids.*' => 'integer',
            'status' => 'required|string|in:' . implode(',', self::VALID_STATUSES),
        ]);

        $companyProfile = Auth::user()->companyProfile;
        if (!$companyProfile) {
            return response()->json(['status' => false, 'message' => 'Company profile not found'], 404);
        }

        $applications = Applications::with(['job', 'workerProfile.user'])
            ->whereIn('id', $request->app_ids)
            ->whereHas('job', fn ($q) => $q->where('company_profiles_id', $companyProfile->id))
            ->get();

        foreach ($applications as $application) {
            $this->applyStatusTransition($application, $request->status);
        }

        return response()->json([
            'status' => true,
            'message' => count($applications) . ' application(s) updated to ' . $request->status,
            'updated_count' => count($applications),
        ]);
    }

    public function screening($id)
    {
        $application = $this->findCompanyApplicationOrFail($id);
        $this->applyStatusTransition($application, 'Screening');

        return response()->json([
            'status' => true,
            'message' => 'Status lamaran berhasil diubah menjadi Screening',
            'data' => $application,
        ]);
    }

    public function remove($id)
    {
        $application = $this->findCompanyApplicationOrFail($id);
        $this->applyStatusTransition($application, 'Rejected');

        return response()->json([
            'status' => true,
            'message' => 'Status lamaran berhasil diubah menjadi Rejected',
            'data' => $application,
        ]);
    }

    public function hired($id)
    {
        $application = $this->findCompanyApplicationOrFail($id);
        $this->applyStatusTransition($application, 'Hired');

        return response()->json([
            'status' => true,
            'message' => 'Status lamaran berhasil diubah menjadi Hired',
            'data' => $application,
        ]);
    }

    public function destroy(Applications $applications)
    {
        //
    }

    /**
     * GET /company/applications
     */
    public function companyApplications(Request $request)
    {
        $companyProfile = Auth::user()->companyProfile;

        if (!$companyProfile) {
            return response()->json([
                'status' => false,
                'message' => 'Company profile not found',
            ], 404);
        }

        $applications = Applications::with([
                'workerProfile.workerSkills.skill',
                'workerProfile.workerExperiences',
                'workerProfile.workerEducations',
                'workerProfile.user',
                'job.companyProfile',
            ])
            ->whereHas('job', function ($query) use ($companyProfile) {
                $query->where('company_profiles_id', $companyProfile->id);
            })
            ->latest()
            ->get();

        return response()->json([
            'status' => true,
            'applications' => $applications,
        ]);
    }

    /**
     * GET /worker/applications
     */
    public function workerApplications(Request $request)
    {
        $workerProfile = Auth::user()->workerProfile;

        if (!$workerProfile) {
            return response()->json([
                'status' => false,
                'message' => 'Worker profile not found. Please complete your profile first.',
            ], 404);
        }

        try {
            $applications = Applications::with(['job.companyProfile', 'workerProfile'])
                ->where('worker_profile_id', $workerProfile->id)
                ->latest('applied_at')
                ->get();

            return response()->json([
                'status' => true,
                'applications' => $applications,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Failed to fetch applications: ' . $e->getMessage(),
            ], 500);
        }
    }

    protected function findCompanyApplicationOrFail($id): Applications
    {
        $companyProfile = Auth::user()->companyProfile;
        if (!$companyProfile) {
            abort(403, 'Company profile not found');
        }

        return Applications::with(['job', 'workerProfile.user'])
            ->whereHas('job', fn ($q) => $q->where('company_profiles_id', $companyProfile->id))
            ->findOrFail($id);
    }

    protected function applyStatusTransition(Applications $application, string $status, array $extra = []): void
    {
        $application->status = $status;
        $application->reviewed_at = now();
        if (array_key_exists('interview_date', $extra) && $extra['interview_date'] !== null) {
            $application->interview_date = $extra['interview_date'];
        }
        if (array_key_exists('interview_time', $extra) && $extra['interview_time'] !== null) {
            $application->interview_time = $extra['interview_time'];
        }
        if (array_key_exists('interview_notes', $extra) && $extra['interview_notes'] !== null) {
            $application->interview_notes = $extra['interview_notes'];
        }
        $application->save();

        $workerUser = $application->workerProfile?->user;
        if ($workerUser) {
            $jobTitle = $application->job?->job_title ?: 'your application';
            $scheduleSuffix = '';
            if ($status === 'Interview' && $application->interview_date) {
                $scheduleSuffix = " (Schedule: {$application->interview_date}" .
                    ($application->interview_time ? " at {$application->interview_time}" : '') . ')';
            }

            $workerUser->notify(new GeneralNotification([
                'title' => 'Application Status Updated',
                'message' => "Your application for {$jobTitle} is now {$status}{$scheduleSuffix}",
                'type' => 'status',
                'url' => '/graduate/applications',
            ]));
        }
    }

    protected function computeMatchScore(Jobs $job, $workerProfile): int
    {
        $jobSkills = $job->skills->pluck('skill_name')->map(fn ($s) => strtolower(trim($s)))->all();
        $workerSkills = $workerProfile->workerSkills
            ->map(fn ($ws) => strtolower(trim((string) ($ws->skill?->skill_name ?? ''))))
            ->filter()
            ->all();

        $score = 60;
        if (!empty($jobSkills)) {
            $matched = count(array_intersect($jobSkills, $workerSkills));
            $skillRatio = $matched / count($jobSkills);
            $score = (int) round(45 + ($skillRatio * 45));
        }

        if (!empty($workerProfile->rekomendasi_utama) && !empty($job->kategori) &&
            strcasecmp($workerProfile->rekomendasi_utama, $job->kategori) === 0) {
            $score += 10;
        }

        return max(35, min(99, $score));
    }
}
