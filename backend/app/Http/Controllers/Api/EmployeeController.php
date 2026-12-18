<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class EmployeeController extends Controller
{
    private function rules(?Employee $employee = null): array
    {
        return [
            'name' => 'required|string|max:255',
            'email' => [
                'required',
                'email',
                Rule::unique('employees', 'email')->ignore($employee?->id),
            ],
            'phone' => 'nullable|string|max:50',
            'department' => 'required|in:Development,Design,Marketing,Human Resources',
            'position' => 'required|string|max:255',
            'role' => 'required|in:Employee,Manager,Admin',
            'status' => 'required|in:Active,Inactive',
            'join_date' => 'required|date',
        ];
    }

    public function index()
    {
        return response()->json(Employee::latest()->get());
    }

    public function store(Request $request)
    {
        $employee = Employee::create($request->validate($this->rules()));

        return response()->json($employee, 201);
    }

    public function show(Employee $employee)
    {
        return response()->json($employee);
    }

    public function update(Request $request, Employee $employee)
    {
        $employee->update($request->validate($this->rules($employee)));

        return response()->json($employee);
    }

    public function destroy(Employee $employee)
    {
        $employee->delete();

        return response()->noContent();
    }
}