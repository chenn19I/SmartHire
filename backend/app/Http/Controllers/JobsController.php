<?php

namespace App\Http\Controllers;

use App\Models\Jobs;
use App\Models\Skills;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class JobsController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        try {
            $user = Auth::user();
            $query = Jobs::with([
                'companyProfile',
                'companyProfile.user',
                'skills',
                'requirements',
            ])->latest();

            if ($user && $user->role === 'Company' && $user->companyProfile) {
                $companyId = $user->companyProfile->id;
                $query->where(function ($q) use ($companyId) {
                    $q->where('status', 'Published')
                        ->orWhere('company_profiles_id', $companyId);
                });
            } else {
                $query->where('status', 'Published');
            }

            return response()->json([
                'status' => true,
                'data' => $query->get(),
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    public function indexCompanyJobs()
    {
        $company = Auth::user()->companyProfile;

        if (!$company) {
            return response()->json([
                'status' => false,
                'message' => 'User ini belum memiliki profil perusahaan.',
            ], 403);
        }

        try {
            $jobs = Jobs::with(['companyProfile.user', 'skills', 'requirements'])
                ->where('company_profiles_id', $company->id)
                ->latest()
                ->get();

            return response()->json([
                'status' => true,
                'message' => 'Data jobs milik perusahaan Anda berhasil ditemukan',
                'data' => $jobs,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Gagal mengambil data: ' . $e->getMessage(),
            ], 500);
        }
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
        $company = Auth::user()->companyProfile;

        if (!$company) {
            return response()->json([
                'status' => false,
                'message' => 'User ini belum memiliki profil perusahaan.',
            ], 403);
        }

        $data = $request->all();
        $data['company_profiles_id'] = $company->id;

        $validator = Validator::make($data, [
            'company_profiles_id' => 'required|integer|exists:company_profiles,id',
            'job_title' => 'required|string|max:255',
            'location' => 'required|string|max:255',
            'job_type' => 'required|in:Full-time,Part-time,Internship,Freelance,Kontrak',
            'experience_level' => 'required|in:Fresh Graduate,Entry Level,Mid Level,Senior Level,Manajerial',
            'salary' => 'required|integer|min:0',
            'job_description' => 'required|string|min:20',
            'status' => 'required|in:Draft,Published,Closed',
            'kategori' => 'required|string',
            'skills' => 'required|array|min:1',
            'skills.*' => 'required|string|max:50',
            'requirements' => 'nullable|array',
            'requirements.*' => 'required|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => $validator->errors()->first() ?: 'Validasi error',
                'errors' => $validator->errors(),
            ], 422);
        }

        try {
            $job = DB::transaction(function () use ($request, $company) {
                $newJob = Jobs::create([
                    'company_profiles_id' => $company->id,
                    'job_title' => $request->job_title,
                    'location' => $request->location,
                    'job_type' => $request->job_type,
                    'experience_level' => $request->experience_level,
                    'salary' => $request->salary,
                    'job_description' => $request->job_description,
                    'status' => $request->status,
                    'kategori' => $request->kategori,
                ]);

                $newJob->skills()->attach($this->resolveSkillIds($request->skills));
                $this->syncRequirements($newJob, $request->requirements ?? []);

                return $newJob;
            });

            return response()->json([
                'status' => true,
                'message' => 'Data Job Berhasil Ditambahkan !',
                'data' => $job->load(['companyProfile.user', 'skills', 'requirements']),
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Terjadi kesalahan saat menyimpan data: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        try {
            $job = Jobs::with(['companyProfile.user', 'skills', 'requirements'])->findOrFail($id);

            return response()->json([
                'status' => true,
                'message' => 'Data jobs berhasil ditemukan',
                'data' => $job,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Job tidak ditemukan.',
            ], 404);
        }
    }

    public function edit(Jobs $jobs)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        $company = Auth::user()->companyProfile;

        if (!$company) {
            return response()->json([
                'status' => false,
                'message' => 'User ini belum memiliki profil perusahaan.',
            ], 403);
        }

        $job = Jobs::where('id', $id)
            ->where('company_profiles_id', $company->id)
            ->first();

        if (!$job) {
            return response()->json([
                'status' => false,
                'message' => 'Job tidak ditemukan atau Anda tidak memiliki akses untuk mengubahnya.',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'job_title' => 'required|string|max:255',
            'location' => 'required|string|max:255',
            'job_type' => 'required|in:Full-time,Part-time,Internship,Freelance,Kontrak',
            'experience_level' => 'required|in:Fresh Graduate,Entry Level,Mid Level,Senior Level,Manajerial',
            'salary' => 'required|integer|min:0',
            'job_description' => 'required|string|min:20',
            'status' => 'required|in:Draft,Published,Closed',
            'kategori' => 'required|string',
            'skills' => 'required|array|min:1',
            'skills.*' => 'required|string|max:50',
            'requirements' => 'nullable|array',
            'requirements.*' => 'required|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => $validator->errors()->first() ?: 'Validasi error',
                'errors' => $validator->errors(),
            ], 422);
        }

        try {
            $updatedJob = DB::transaction(function () use ($request, $job) {
                $job->update([
                    'job_title' => $request->job_title,
                    'location' => $request->location,
                    'job_type' => $request->job_type,
                    'experience_level' => $request->experience_level,
                    'salary' => $request->salary,
                    'job_description' => $request->job_description,
                    'status' => $request->status,
                    'kategori' => $request->kategori,
                ]);

                $job->skills()->sync($this->resolveSkillIds($request->skills));

                if ($request->has('requirements')) {
                    $job->requirements()->delete();
                    $this->syncRequirements($job, $request->requirements ?? []);
                }

                return $job;
            });

            return response()->json([
                'status' => true,
                'message' => 'Data Job Berhasil Diperbarui!',
                'data' => $updatedJob->load(['companyProfile.user', 'skills', 'requirements']),
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Terjadi kesalahan saat memperbarui data: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function updateStatus(Request $request, $id)
    {
        $company = Auth::user()->companyProfile;
        if (!$company) {
            return response()->json(['status' => false, 'message' => 'Profil perusahaan tidak ditemukan.'], 403);
        }

        $job = Jobs::where('id', $id)->where('company_profiles_id', $company->id)->first();
        if (!$job) {
            return response()->json(['status' => false, 'message' => 'Job tidak ditemukan.'], 404);
        }

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:Draft,Published,Closed',
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => false, 'message' => $validator->errors()->first()], 422);
        }

        $job->status = $request->status;
        $job->save();

        return response()->json([
            'status' => true,
            'message' => 'Status lowongan berhasil diubah menjadi ' . $request->status,
            'data' => $job->load(['companyProfile.user', 'skills', 'requirements']),
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $company = Auth::user()->companyProfile;

        if (!$company) {
            return response()->json([
                'status' => false,
                'message' => 'User ini belum memiliki profil perusahaan.',
            ], 403);
        }

        $job = Jobs::where('id', $id)
            ->where('company_profiles_id', $company->id)
            ->first();

        if (!$job) {
            return response()->json([
                'status' => false,
                'message' => 'Job tidak ditemukan atau Anda tidak memiliki akses untuk menghapusnya.',
            ], 404);
        }

        try {
            DB::transaction(function () use ($job) {
                $job->skills()->detach();
                $job->requirements()->delete();
                $job->delete();
            });

            return response()->json([
                'status' => true,
                'message' => 'Data Job dan kualifikasinya Berhasil Dihapus',
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Terjadi kesalahan saat menghapus data: ' . $e->getMessage(),
            ], 500);
        }
    }

    protected function resolveSkillIds(array $skillNames): array
    {
        $skillIds = [];
        foreach ($skillNames as $skillName) {
            $cleanName = ucwords(strtolower(trim((string) $skillName)));
            if ($cleanName === '') {
                continue;
            }
            $skill = Skills::firstOrCreate(['skill_name' => $cleanName]);
            $skillIds[] = $skill->id;
        }
        return array_values(array_unique($skillIds));
    }

    protected function syncRequirements(Jobs $job, array $requirements): void
    {
        foreach ($requirements as $requirementText) {
            $trimmed = trim((string) $requirementText);
            if ($trimmed !== '') {
                $job->requirements()->create([
                    'requirement_text' => ucfirst($trimmed),
                ]);
            }
        }
    }
}
