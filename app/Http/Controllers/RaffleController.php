<?php

namespace App\Http\Controllers;

use App\Models\Employee;
use Illuminate\Http\Request;

class RaffleController extends Controller
{
    public function eligible()
    {
        $employees = Employee::eligible()
            ->get(['id', 'epf_no', 'name', 'division']);

        return response()->json($employees);
    }

    public function draw()
    {
        $eligible = Employee::eligible()->get();

        if ($eligible->count() < 1) {
            return response()->json(['error' => 'No eligible employees for the draw.'], 422);
        }

        if ($eligible->count() < 5) {
            // Still allow but include a warning
            $warning = 'Warning: fewer than 5 eligible employees remaining.';
        }

        $winner = $eligible->random();
        $winner->update(['is_winner' => true]);

        $response = [
            'winner' => $winner->only(['id', 'epf_no', 'name', 'division']),
        ];

        if (isset($warning)) {
            $response['warning'] = $warning;
        }

        return response()->json($response);
    }

    public function winners()
    {
        $winners = Employee::winners()
            ->orderBy('updated_at', 'asc')
            ->get(['id', 'epf_no', 'name', 'division', 'updated_at']);

        return response()->json($winners);
    }

    public function stats()
    {
        return response()->json([
            'total_employees' => Employee::active()->count(),
            'total_attended'  => Employee::active()->attended()->count(),
            'total_eligible'  => Employee::eligible()->count(),
            'total_winners'   => Employee::winners()->count(),
        ]);
    }

    public function reset()
    {
        Employee::where('is_winner', true)->update(['is_winner' => false]);

        return response()->json(['message' => 'All winners have been reset.']);
    }
}
