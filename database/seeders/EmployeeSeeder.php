<?php

namespace Database\Seeders;

use App\Models\Employee;
use Illuminate\Database\Seeder;

class EmployeeSeeder extends Seeder
{
    public function run(): void
    {
        $jsonPath = database_path('data/employees.json');

        if (!file_exists($jsonPath)) {
            $this->command->warn('employees.json not found at ' . $jsonPath);
            $this->command->info('Please place the employee data file at database/data/employees.json');
            return;
        }

        $data = json_decode(file_get_contents($jsonPath), true);

        if (!$data || !isset($data['participants'])) {
            $this->command->error('Invalid JSON structure. Expected { "participants": [...], "removed_epfs": [...] }');
            return;
        }

        $removedEpfs = $data['removed_epfs'] ?? [
            '852', '1461', '3034', '3189', '4768', '4820', '5106', '5543',
            '5696', '5905', '6039', '6142', '6203', '6207', '6241', '6274',
            '6344', '6352', '6353', '6498', '6537', '6549', '6554', '6558',
            '6611', '6650', '6671', '6737', '6743', '6780', '6810', '6838',
            '6867', '6873', '6909', '6967', '6978', '7040', '7052', '7097',
            '0T1048', '0T1073', '0T1075', '0T1095', '0T1128', '0T1155', '0T1157',
        ];

        $employees = [];
        $now = now();

        foreach ($data['participants'] as $participant) {
            $employees[] = [
                'epf_no'     => $participant['epf_no'],
                'name'       => $participant['name'],
                'division'   => $participant['division'] ?? '',
                'nic'        => $participant['nic'] ?? null,
                'is_removed' => in_array($participant['epf_no'], $removedEpfs),
                'is_attended'=> false,
                'is_winner'  => false,
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        // Insert in chunks for efficiency
        foreach (array_chunk($employees, 100) as $chunk) {
            Employee::insert($chunk);
        }

        $total = count($employees);
        $removed = count(array_filter($employees, fn($e) => $e['is_removed']));
        $this->command->info("Seeded {$total} employees ({$removed} marked as removed).");
    }
}
