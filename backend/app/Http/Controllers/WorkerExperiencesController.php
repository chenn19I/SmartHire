<?php

namespace App\Http\Controllers;

use App\Models\WorkerExperiences;
use App\Models\WorkerProfiles;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class WorkerExperiencesController extends Controller
{
    public function index()
    {
        $profile = Auth::user()->workerProfile;
        if (!$profile) {
            return response()->json(['status' => true, 'data' => []]);
        }

        $items = $profile->workerExperiences()->orderByDesc('start_date')->get();
        return response()->json(['status' => true, 'data' => $items]);
    }

    public function store(Request $request)
    {
        $user = Auth::user();
        $profile = WorkerProfiles::firstOrCreate(
            ['user_id' => $user->id],
            ['full_name' => $user->username, 'username' => $user->username]
        );

        $validator = Validator::make($request->all(), [
            'company_name' => 'required|string|max:120',
            'position' => 'required|string|max:120',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
            'is_current' => 'nullable|boolean',
            'description' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $data = $validator->validated();
        $isCurrent = (bool) ($data['is_current'] ?? false);

        $experience = WorkerExperiences::create([
            'worker_profile_id' => $profile->id,
            'company_name' => $data['company_name'],
            'position' => $data['position'],
            'start_date' => $data['start_date'] ?? null,
            'end_date' => $isCurrent ? null : ($data['end_date'] ?? null),
            'is_current' => $isCurrent,
            'description' => $data['description'] ?? null,
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Experience added successfully',
            'data' => $experience,
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $profile = Auth::user()->workerProfile;
        if (!$profile) {
            return response()->json(['status' => false, 'message' => 'Profile not found'], 404);
        }

        $experience = WorkerExperiences::where('worker_profile_id', $profile->id)->findOrFail($id);

        $validator = Validator::make($request->all(), [
            'company_name' => 'required|string|max:120',
            'position' => 'required|string|max:120',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
            'is_current' => 'nullable|boolean',
            'description' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $data = $validator->validated();
        $isCurrent = (bool) ($data['is_current'] ?? false);
        $data['is_current'] = $isCurrent;
        if ($isCurrent) {
            $data['end_date'] = null;
        }

        $experience->update($data);

        return response()->json([
            'status' => true,
            'message' => 'Experience updated successfully',
            'data' => $experience,
        ]);
    }

    public function destroy($id)
    {
        $profile = Auth::user()->workerProfile;
        if (!$profile) {
            return response()->json(['status' => false, 'message' => 'Profile not found'], 404);
        }

        $experience = WorkerExperiences::where('worker_profile_id', $profile->id)->findOrFail($id);
        $experience->delete();

        return response()->json([
            'status' => true,
            'message' => 'Experience deleted successfully',
        ]);
    }
}
