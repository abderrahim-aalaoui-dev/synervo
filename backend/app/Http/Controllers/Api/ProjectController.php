<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    private function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'company_id' => 'required|exists:companies,id',
            'manager' => 'required|string|max:255',
            'start_date' => 'required|date',
            'deadline' => 'required|date|after_or_equal:start_date',
            'priority' => 'required|in:Low,Medium,High',
            'status' => 'required|in:In Progress,Completed,On Hold',
            'progress' => 'required|integer|min:0|max:100',
        ];
    }

    public function index()
    {
        return response()->json(
            Project::with('company:id,name')->latest()->get()
        );
    }

    public function store(Request $request)
    {
        $project = Project::create($request->validate($this->rules()));

        return response()->json($project->load('company:id,name'), 201);
    }

    public function show(Project $project)
    {
        return response()->json($project->load('company:id,name'));
    }

    public function update(Request $request, Project $project)
    {
        $project->update($request->validate($this->rules()));

        return response()->json($project->load('company:id,name'));
    }

    public function destroy(Project $project)
    {
        $project->delete();

        return response()->noContent();
    }
}