<?php

namespace App\Http\Controllers\Api\Pos;

use App\Actions\Pos\CloseShift;
use App\Actions\Pos\OpenShift;
use App\Enums\Role;
use App\Exceptions\PosException;
use App\Http\Controllers\Controller;
use App\Http\Requests\Pos\CloseShiftRequest;
use App\Http\Requests\Pos\OpenShiftRequest;
use App\Models\CashShift;
use App\Models\Payment;
use App\Models\Sale;
use Carbon\Carbon;
use DateTimeInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

/**
 * Shift kasir lewat REST API (Tahap 11C, kasir dan admin). Aturan uang tetap di
 * OpenShift dan CloseShift: satu shift aktif per kasir, kas tidak negatif, hanya
 * pemilik yang menutup, sekali saja, dan selisih wajib bercatatan. Isinya
 * dipindah apa adanya dari controller web lama.
 */
class ShiftController extends Controller
{
    public function store(OpenShiftRequest $request, OpenShift $action): JsonResponse
    {
        try {
            $shift = $action->handle($request->user(), $request->validated('opening_cash'));
        } catch (PosException $e) {
            throw ValidationException::withMessages(['opening_cash' => $e->getMessage()]);
        }

        return response()->json([
            'message' => 'Shift dibuka.',
            'data' => $this->present($shift->fresh()),
        ], 201);
    }

    /** Ringkasan sebelum tutup shift. Angka "seharusnya" baru muncul setelah ditutup. */
    public function closing(Request $request): JsonResponse
    {
        $shift = CashShift::activeFor($request->user());

        if ($shift === null) {
            return response()->json(['message' => 'Tidak ada shift aktif.'], 404);
        }

        $valid = Sale::where('cash_shift_id', $shift->id)->whereDoesntHave('void');

        return response()->json([
            'data' => [
                'id' => $shift->id,
                'opened_at' => $this->time($shift->opened_at),
                'opening_cash' => $shift->opening_cash,
                'sales_count' => (clone $valid)->count(),
                'cash_sales' => (int) Payment::whereIn('sale_id', (clone $valid)->select('id'))->sum('amount'),
                'voided_count' => Sale::where('cash_shift_id', $shift->id)->whereHas('void')->count(),
            ],
        ]);
    }

    public function close(CloseShiftRequest $request, CloseShift $action): JsonResponse
    {
        $shift = CashShift::activeFor($request->user());

        if ($shift === null) {
            return response()->json(['message' => 'Tidak ada shift aktif.'], 404);
        }

        try {
            $closed = $action->handle(
                $shift,
                $request->user(),
                $request->validated('counted_cash'),
                $request->validated('closing_note'),
            );
        } catch (PosException $e) {
            throw ValidationException::withMessages(['counted_cash' => $e->getMessage()]);
        }

        return response()->json([
            'message' => 'Shift ditutup.',
            'data' => $this->present($closed),
        ]);
    }

    /** Hasil shift (setelah ditutup, atau shift yang masih berjalan). Pemilik dan admin saja. */
    public function show(Request $request, CashShift $shift): JsonResponse
    {
        abort_unless(
            $shift->user_id === $request->user()->id || $request->user()->hasRole(Role::Admin->value),
            403,
        );

        return response()->json(['data' => $this->present($shift)]);
    }

    /** @return array<string, mixed> */
    private function present(CashShift $shift): array
    {
        return [
            'id' => $shift->id,
            'cashier' => $shift->user->name,
            'opened_at' => $this->time($shift->opened_at),
            'closed_at' => $shift->closed_at ? $this->time($shift->closed_at) : null,
            'opening_cash' => $shift->opening_cash,
            'expected_cash' => $shift->expected_cash,
            'counted_cash' => $shift->counted_cash,
            'difference' => $shift->difference,
            'closing_note' => $shift->closing_note,
        ];
    }

    private function time(DateTimeInterface $at): string
    {
        return Carbon::instance($at)->timezone(config('app.display_timezone'))->format('Y-m-d H:i:s');
    }
}
