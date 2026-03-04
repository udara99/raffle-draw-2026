<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Employee extends Model
{
    protected $fillable = [
        'epf_no',
        'name',
        'division',
        'nic',
        'is_removed',
        'is_attended',
        'is_winner',
    ];

    protected $casts = [
        'is_removed' => 'boolean',
        'is_attended' => 'boolean',
        'is_winner' => 'boolean',
    ];

    public function scopeActive($query)
    {
        return $query->where('is_removed', false);
    }

    public function scopeAttended($query)
    {
        return $query->where('is_attended', true);
    }

    public function scopeEligible($query)
    {
        return $query->where('is_attended', true)
                     ->where('is_winner', false)
                     ->where('is_removed', false);
    }

    public function scopeWinners($query)
    {
        return $query->where('is_winner', true);
    }
}
