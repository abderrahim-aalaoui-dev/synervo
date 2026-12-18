<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Task extends Model
{
    protected $fillable = [
        'title',
        'project_id',
        'assigned_to',
        'priority',
        'status',
        'deadline',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
}