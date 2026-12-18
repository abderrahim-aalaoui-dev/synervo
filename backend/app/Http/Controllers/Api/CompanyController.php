<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Company;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CompanyController extends Controller
{
    // عرض جميع الشركات
    public function index()
    {
        return response()->json(
            Company::latest()->get()
        );
    }

    // إضافة شركة جديدة
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:companies,email',
            'industry' => 'required|string|max:255',
            'status' => 'sometimes|in:Active,Inactive',
        ]);

        $company = Company::create($validated);

        return response()->json($company, 201);
    }

    // عرض شركة واحدة
    public function show(Company $company)
    {
        return response()->json($company);
    }

    // تعديل شركة
    public function update(Request $request, Company $company)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => [
                'required',
                'email',
                Rule::unique('companies', 'email')->ignore($company->id),
            ],
            'industry' => 'required|string|max:255',
            'status' => 'sometimes|in:Active,Inactive',
        ]);

        $company->update($validated);

        return response()->json($company);
    }

    // حذف شركة
    public function destroy(Company $company)
{
    $company->delete();

    return response()->noContent();
}
}
