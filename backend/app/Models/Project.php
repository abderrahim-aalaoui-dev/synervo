<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Project extends Model
{
    protected $fillable = [
        'name',
        'company_id',
        'manager',
        'start_date',
        'deadline',
        'priority',
        'status',
        'progress',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }
}