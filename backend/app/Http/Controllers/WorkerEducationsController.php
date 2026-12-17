<?php

namespace App\Http\Controllers;

use App\Models\WorkerEducations;
use App\Models\WorkerProfiles;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class WorkerEducationsController extends Controller
{
    public function index()
    {
        $profile = Auth::user()->workerProfile;
        if (!$profile) {
            return response()->json(['status' => true, 'data' => []]);
        }

        $items = $profile->workerEducations()->orderByDesc('end_year')->get();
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
            'institution' => 'required|string|max:100',
            'degree' => 'required|string|max:50',
            'field_of_study' => 'required|string|max:100',
            'start_year' => 'required|integer|min:1950|max:2040',
            'end_year' => 'required|integer|min:1950|max:2045',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $data = $validator->validated();
        $education = WorkerEducations::create([
            'worker_profile_id' => $profile->id,
            'institution' => $data['institution'],
            'degree' => $data['degree'],
            'field_of_study' => $data['field_of_study'],
            'start_year' => $data['start_year'],
            'end_year' => $data['end_year'],
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Education added successfully',
            'data' => $education,
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $profile = Auth::user()->workerProfile;
        if (!$profile) {
            return response()->json(['status' => false, 'message' => 'Profile not found'], 404);
        }

        $education = WorkerEducations::where('worker_profile_id', $profile->id)->findOrFail($id);

        $validator = Validator::make($request->all(), [
            'institution' => 'required|string|max:100',
            'degree' => 'required|string|max:50',
            'field_of_study' => 'required|string|max:100',
            'start_year' => 'required|integer|min:1950|max:2040',
            'end_year' => 'required|integer|min:1950|max:2045',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $education->update($validator->validated());

        return response()->json([
            'status' => true,
            'message' => 'Education updated successfully',
            'data' => $education,
        ]);
    }

    public function destroy($id)
    {
        $profile = Auth::user()->workerProfile;
        if (!$profile) {
            return response()->json(['status' => false, 'message' => 'Profile not found'], 404);
        }

        $education = WorkerEducations::where('worker_profile_id', $profile->id)->findOrFail($id);
        $education->delete();

        return response()->json([
            'status' => true,
            'message' => 'Education deleted successfully',
        ]);
    }
}
