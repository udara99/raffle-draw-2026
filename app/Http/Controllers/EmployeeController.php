<?php

namespace App\Http\Controllers;

use App\Models\Employee;
use Illuminate\Http\Request;

class EmployeeController extends Controller
{
    public function search(Request $request)
    {
        $query = trim($request->input('q', ''));

        if (empty($query)) {
            return response()->json([]);
        }

        $employees = Employee::active()
            ->where(function ($q) use ($query) {
                $q->where('epf_no', 'like', "%{$query}%")
                  ->orWhere('name', 'like', "%{$query}%")
                  ->orWhere('nic', 'like', "%{$query}%");
            })
            ->orderByRaw("CASE WHEN epf_no = ? THEN 0 WHEN epf_no LIKE ? THEN 1 WHEN name LIKE ? THEN 2 ELSE 3 END", [
                $query, "{$query}%", "{$query}%"
            ])
            ->limit(10)
            ->get(['id', 'epf_no', 'name', 'division', 'nic', 'is_attended']);

        return response()->json($employees);
    }

    public function attend(Employee $employee)
    {
        if ($employee->is_removed) {
            return response()->json(['error' => 'This employee is excluded from the event.'], 403);
        }

        $employee->update(['is_attended' => true]);

        return response()->json($employee->only(['id', 'epf_no', 'name', 'division', 'nic', 'is_attended']));
    }
}
