<?php

namespace App\Http\Controllers\Api\Members;

use App\Actions\Savings\PostSaving;
use App\Enums\SavingsEntryType;
use App\Enums\SavingsType;
use App\Exceptions\SavingsException;
use App\Http\Controllers\Controller;
use App\Http\Requests\Members\ReverseSavingsRequest;
use App\Http\Requests\Members\SavingsRequest;
use App\Models\Member;
use App\Models\SavingsEntry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

/**
 * Buku simpanan lewat REST API (Tahap 11D, admin dan bendahara): riwayat, setor,
 * tarik, dan pembalikan. Semua tulisan lewat PostSaving (satu pintu ledger
 * hanya-tambah); controller hanya meneruskan dan memetakan galat ke 422.
 */
class SavingsController extends Controller
{
    /** Riwayat simpanan satu anggota, terbaru di atas, bisa disaring per jenis (`?jenis=`). */
    public function index(Request $request, Member $member): JsonResponse
    {
        $tz = config('app.display_timezone');
        $type = SavingsType::tryFrom((string) $request->query('jenis', ''));

        $entries = SavingsEntry::query()
            ->where('member_id', $member->id)
            ->when($type, fn ($q) => $q->where('savings_type', $type))
            ->with(['creator:id,name', 'reversedBy:id,reverses_entry_id'])
            ->orderByDesc('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (SavingsEntry $e) => [
                'id' => $e->id,
                'number' => $e->number,
                'occurred_at' => $e->occurred_at->timezone($tz)->format('Y-m-d H:i:s'),
                'savings_type' => $e->savings_type->value,
                'type_label' => $e->savings_type->label(),
                'entry_type' => $e->entry_type->value,
                'entry_label' => $e->entry_type->label(),
                'amount' => $e->amount,
                'balance_after' => $e->balance_after,
                'period' => $e->period?->format('Y-m'),
                'note' => $e->note,
                'by' => $e->creator?->name,
                'is_reversal' => $e->entry_type === SavingsEntryType::Reversal,
                'is_reversed' => $e->reversedBy !== null,
                'can_reverse' => $e->entry_type !== SavingsEntryType::Reversal && $e->reversedBy === null,
            ]);

        return response()->json($entries->toArray() + ['filter' => $type?->value]);
    }

    /** Setor atau tarik (`kind`). Aturan ada di PostSaving; controller hanya meneruskan. */
    public function store(SavingsRequest $request, Member $member, PostSaving $action): JsonResponse
    {
        $data = $request->validated();
        $type = SavingsType::from($data['savings_type']);

        try {
            $entry = $data['kind'] === 'deposit'
                ? $action->deposit($member, $type, $data['amount'], $request->user()->id, $data['period'] ?? null, $data['note'] ?? null)
                : $action->withdraw($member, $type, $data['amount'], $request->user()->id, $data['note'] ?? null);
        } catch (SavingsException $e) {
            throw ValidationException::withMessages(['amount' => $e->getMessage()]);
        }

        return response()->json([
            'message' => "Tercatat {$entry->number}.",
            'data' => $this->present($entry) + ['balances' => $member->balances()],
        ], 201);
    }

    /** Balik satu baris dengan baris baru berlawanan tanda (PostSaving::reverse). */
    public function reverse(ReverseSavingsRequest $request, SavingsEntry $entry, PostSaving $action): JsonResponse
    {
        try {
            $reversal = $action->reverse($entry, $request->user()->id, $request->validated('reason'));
        } catch (SavingsException $e) {
            throw ValidationException::withMessages(['reason' => $e->getMessage()]);
        }

        return response()->json([
            'message' => "{$entry->number} dibalik ({$reversal->number}).",
            'data' => $this->present($reversal) + [
                'reverses' => $entry->number,
                'balances' => $entry->member()->first()->balances(),
            ],
        ], 201);
    }

    /** @return array<string, mixed> */
    private function present(SavingsEntry $entry): array
    {
        return [
            'id' => $entry->id,
            'number' => $entry->number,
            'member_id' => $entry->member_id,
            'savings_type' => $entry->savings_type->value,
            'entry_type' => $entry->entry_type->value,
            'amount' => $entry->amount,
            'balance_after' => $entry->balance_after,
            'period' => $entry->period ? $entry->period->format('Y-m') : null,
            'occurred_at' => $entry->occurred_at->timezone(config('app.display_timezone'))->format('Y-m-d H:i:s'),
        ];
    }
}
