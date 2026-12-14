<?php

namespace App\Http\Controllers;

use App\Services\DashboardReportService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        private readonly DashboardReportService $reportService
    ) {}

    /**
     * Tampilkan KPI omzet, laba kotor, breakdown metode bayar, dan stok menipis (Owner).
     */
    public function index(Request $request): Response
    {
        $preset = (string) $request->input('preset', 'today');
        $dateFrom = $request->input('date_from');
        $dateTo = $request->input('date_to');

        $report = $this->reportService->getReport(
            $preset,
            is_string($dateFrom) ? $dateFrom : null,
            is_string($dateTo) ? $dateTo : null
        );

        return Inertia::render('Dashboard/Index', $report);
    }
}
