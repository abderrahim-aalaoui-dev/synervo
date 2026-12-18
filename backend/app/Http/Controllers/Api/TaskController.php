<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    private function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'project_id' => 'required|exists:projects,id',
            'assigned_to' => 'required|string|max:255',
            'priority' => 'required|in:Low,Medium,High',
            'status' => 'required|in:To Do,In Progress,Completed',
            'deadline' => 'nullable|date',
        ];
    }

    public function index()
    {
        return response()->json(
            Task::with('project:id,name')->latest()->get()
        );
    }

    public function store(Request $request)
    {
        $task = Task::create($request->validate($this->rules()));

        return response()->json($task->load('project:id,name'), 201);
    }

    public function show(Task $task)
    {
        return response()->json($task->load('project:id,name'));
    }

    public function update(Request $request, Task $task)
    {
        $task->update($request->validate($this->rules()));

        return response()->json($task->load('project:id,name'));
    }

    public function destroy(Task $task)
    {
        $task->delete();

        return response()->noContent();
    }
}