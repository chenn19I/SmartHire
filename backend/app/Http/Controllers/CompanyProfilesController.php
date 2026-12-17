<?php

namespace App\Http\Controllers;

use App\Models\CompanyProfiles;
use App\Services\AiService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class CompanyProfilesController extends Controller
{
    public function index()
    {
        $user_profile = CompanyProfiles::all();
        return response()->json([
            'status' => true,
            'message' => 'Data company profile berhasil ditemukan',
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

        if (CompanyProfiles::where('user_id', $user_id)->exists()) {
            return response()->json([
                'status' => false,
                'message' => 'Anda sudah memiliki profil perusahaan. Gunakan menu update untuk mengubah data.',
            ], 422);
        }

        $data = $this->normalizeWebsite($request->all());
        $data['user_id'] = $user_id;

        $validator = Validator::make($data, [
            'user_id' => 'required|integer|exists:users,id|unique:company_profiles,user_id',
            'pic_name' => 'nullable|string|max:100',
            'username' => 'nullable|string|max:255',
            'company_name' => 'nullable|string|max:100',
            'phone_number' => 'nullable|string|max:30',
            'company_website' => 'nullable|url|max:255',
            'company_size' => 'nullable|integer|min:1',
            'logo' => 'nullable|image|mimes:jpeg,png,jpg,webp,svg|max:2048',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validasi error',
                'errors' => $validator->errors(),
            ], 422);
        }

        $logoPath = null;
        if ($request->hasFile('logo')) {
            $logoPath = AiService::storeUploadedFile($request->file('logo'), 'company_logos');
        }

        $user_profile = DB::transaction(function () use ($logoPath, $data, $user_id) {
            return CompanyProfiles::create([
                'user_id' => $user_id,
                'pic_name' => $data['pic_name'] ?? null,
                'username' => $data['username'] ?? null,
                'company_name' => $data['company_name'] ?? null,
                'phone_number' => $data['phone_number'] ?? null,
                'company_website' => $data['company_website'] ?? null,
                'company_size' => $data['company_size'] ?? null,
                'logo' => $logoPath,
            ]);
        });

        return response()->json([
            'status' => true,
            'message' => 'Data Profile Berhasil Ditambahkan !',
            'data' => $user_profile,
        ], 201);
    }

    public function show(CompanyProfiles $companyProfiles)
    {
        $user_id = Auth::id();
        $user_profile = CompanyProfiles::where('user_id', $user_id)->first();

        return response()->json([
            'status' => true,
            'message' => 'Data Profile Berhasil Ditemukan',
            'data' => $user_profile,
        ]);
    }

    public function edit(CompanyProfiles $companyProfiles)
    {
        //
    }

    /**
     * Update the specified resource in storage (auto-creates if missing).
     */
    public function update(Request $request)
    {
        $user = Auth::user();
        $user_profile = CompanyProfiles::firstOrCreate(
            ['user_id' => $user->id],
            [
                'pic_name' => $user->username,
                'company_name' => $user->username,
            ]
        );

        $data = $this->normalizeWebsite($request->all());

        $validator = Validator::make($data, [
            'email' => 'nullable|email|unique:users,email,' . $user->id,
            'email_notifications' => 'nullable|boolean',
            'push_notifications' => 'nullable|boolean',
            'pic_name' => 'nullable|string|max:100',
            'username' => 'nullable|string|max:255',
            'company_name' => 'nullable|string|max:100',
            'phone_number' => 'nullable|string|max:30',
            'company_website' => 'nullable|url|max:255',
            'company_size' => 'nullable|integer|min:1',
            'logo' => 'nullable|image|mimes:jpeg,png,jpg,webp,svg|max:2048',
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
        foreach (['email_notifications', 'push_notifications'] as $prefKey) {
            if ($request->has($prefKey)) {
                $userUpdates[$prefKey] = filter_var($request->input($prefKey), FILTER_VALIDATE_BOOLEAN);
            }
        }
        if (!empty($userUpdates)) {
            $user->update($userUpdates);
        }
        unset($validatedData['email'], $validatedData['email_notifications'], $validatedData['push_notifications']);

        // Ensure unique username conflict does not crash with 500
        if (!empty($validatedData['username'])) {
            $taken = CompanyProfiles::where('username', $validatedData['username'])
                ->where('id', '!=', $user_profile->id)
                ->exists();
            if ($taken) {
                return response()->json([
                    'status' => false,
                    'message' => 'Username perusahaan sudah digunakan.',
                ], 422);
            }
        }

        if ($request->hasFile('logo')) {
            AiService::deleteStoredFile($user_profile->logo);
            $validatedData['logo'] = AiService::storeUploadedFile($request->file('logo'), 'company_logos');
        } else {
            unset($validatedData['logo']);
        }

        $user_profile->update($validatedData);

        return response()->json([
            'status' => true,
            'message' => 'Data Profile Berhasil Diperbarui',
            'data' => $user_profile,
            'user' => $user->fresh(),
        ], 200);
    }

    public function destroy(CompanyProfiles $companyProfiles)
    {
        //
    }

    protected function normalizeWebsite(array $data): array
    {
        if (!empty($data['company_website']) && is_string($data['company_website'])) {
            $url = trim($data['company_website']);
            if ($url !== '' && !preg_match('#^https?://#i', $url)) {
                $data['company_website'] = 'https://' . $url;
            }
        }
        return $data;
    }
}
