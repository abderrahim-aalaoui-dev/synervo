<?php

namespace Database\Seeders;
use App\Models\Employee;
use App\Models\Company;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ---------- COMPANIES ----------
        $employees = [
            ['name' => 'Ahmed Benali',  'email' => 'ahmed@techsolutions.com',    'phone' => '+212 600 123 456', 'department' => 'Development',     'position' => 'Frontend Developer',   'role' => 'Employee', 'status' => 'Active',   'join_date' => '2025-03-12'],
            ['name' => 'Sara Amrani',   'email' => 'sara@digitalagency.com',     'phone' => '+212 611 234 567', 'department' => 'Design',          'position' => 'UI/UX Designer',       'role' => 'Manager',  'status' => 'Active',   'join_date' => '2024-09-20'],
            ['name' => 'Youssef Karim', 'email' => 'youssef@smartbusiness.com',  'phone' => '+212 622 345 678', 'department' => 'Marketing',       'position' => 'Marketing Specialist', 'role' => 'Employee', 'status' => 'Inactive', 'join_date' => '2025-01-15'],
            ['name' => 'Salma Idrissi', 'email' => 'salma@techsolutions.com',    'phone' => '+212 633 456 789', 'department' => 'Development',     'position' => 'Backend Developer',    'role' => 'Employee', 'status' => 'Active',   'join_date' => '2025-06-02'],
            ['name' => 'Omar Tazi',     'email' => 'omar@digitalagency.com',     'phone' => '+212 644 567 890', 'department' => 'Human Resources', 'position' => 'HR Manager',          'role' => 'Manager',  'status' => 'Active',   'join_date' => '2024-11-08'],
        ];

        foreach ($employees as $data) {
            Employee::updateOrCreate(['email' => $data['email']], $data);
        }

        $companyId = fn (string $name) => Company::where('name', $name)->value('id');

        // ---------- PROJECTS ----------
        $projects = [
            ['name' => 'Website Redesign',     'company' => 'Tech Solutions',  'manager' => 'Ahmed',   'start_date' => '2026-11-01', 'deadline' => '2027-01-15', 'priority' => 'High',   'status' => 'In Progress', 'progress' => 70],
            ['name' => 'Mobile Application',   'company' => 'Digital Agency',  'manager' => 'Sara',    'start_date' => '2026-10-15', 'deadline' => '2027-02-20', 'priority' => 'Medium', 'status' => 'In Progress', 'progress' => 45],
            ['name' => 'CRM System',           'company' => 'Smart Business',  'manager' => 'Youssef', 'start_date' => '2026-09-01', 'deadline' => '2026-12-01', 'priority' => 'High',   'status' => 'Completed',   'progress' => 100],
            ['name' => 'E-commerce Platform',  'company' => 'Tech Solutions',  'manager' => 'Mariam',  'start_date' => '2026-12-01', 'deadline' => '2027-03-15', 'priority' => 'Low',    'status' => 'On Hold',     'progress' => 25],
            ['name' => 'Fleet Tracking',       'company' => 'Atlas Logistics', 'manager' => 'Omar',    'start_date' => '2026-11-10', 'deadline' => '2027-02-28', 'priority' => 'Medium', 'status' => 'In Progress', 'progress' => 55],
            ['name' => 'Solar Dashboard',      'company' => 'Green Energy',    'manager' => 'Salma',   'start_date' => '2026-12-05', 'deadline' => '2027-04-10', 'priority' => 'High',   'status' => 'In Progress', 'progress' => 30],
        ];

        foreach ($projects as $p) {
            $company = $p['company'];
            unset($p['company']);

            Project::updateOrCreate(
                ['name' => $p['name']],
                $p + ['company_id' => $companyId($company)]
            );
        }

        $projectId = fn (string $name) => Project::where('name', $name)->value('id');

        // ---------- TASKS ----------
        $tasks = [
            ['title' => 'Create homepage design',         'project' => 'Website Redesign',    'assigned_to' => 'Ahmed',   'priority' => 'High',   'status' => 'In Progress', 'deadline' => '2026-12-28'],
            ['title' => 'Responsive mobile layout',       'project' => 'Website Redesign',    'assigned_to' => 'Nadia',   'priority' => 'Medium', 'status' => 'To Do',       'deadline' => '2027-01-05'],
            ['title' => 'Develop authentication system',  'project' => 'Mobile Application',  'assigned_to' => 'Sara',    'priority' => 'High',   'status' => 'To Do',       'deadline' => '2026-12-30'],
            ['title' => 'Push notifications',             'project' => 'Mobile Application',  'assigned_to' => 'Karim',   'priority' => 'Low',    'status' => 'To Do',       'deadline' => '2027-01-25'],
            ['title' => 'Database structure',             'project' => 'CRM System',          'assigned_to' => 'Youssef', 'priority' => 'Medium', 'status' => 'Completed',   'deadline' => '2026-11-20'],
            ['title' => 'Customer import tool',           'project' => 'CRM System',          'assigned_to' => 'Youssef', 'priority' => 'Medium', 'status' => 'Completed',   'deadline' => '2026-11-28'],
            ['title' => 'Payment integration',            'project' => 'E-commerce Platform', 'assigned_to' => 'Omar',    'priority' => 'Medium', 'status' => 'In Progress', 'deadline' => '2027-01-10'],
            ['title' => 'GPS tracking module',            'project' => 'Fleet Tracking',      'assigned_to' => 'Omar',    'priority' => 'High',   'status' => 'In Progress', 'deadline' => '2027-01-18'],
            ['title' => 'Energy charts',                  'project' => 'Solar Dashboard',     'assigned_to' => 'Salma',   'priority' => 'High',   'status' => 'In Progress', 'deadline' => '2027-01-30'],
            ['title' => 'Write API documentation',        'project' => 'Solar Dashboard',     'assigned_to' => 'Hamza',   'priority' => 'Low',    'status' => 'To Do',       'deadline' => null],
        ];

        foreach ($tasks as $t) {
            $project = $t['project'];
            unset($t['project']);

            Task::updateOrCreate(
                ['title' => $t['title']],
                $t + ['project_id' => $projectId($project)]
            );
        }
    }
}