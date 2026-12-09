<?php

namespace App\Http\Controllers\Api\Members;

use App\Actions\Savings\CreateMember;
use App\Actions\Savings\ExitMember;
use App\Actions\Savings\UpdateMember;
use App\Enums\MemberStatus;
use App\Enums\SavingsEntryType;
use App\Enums\SavingsType;
use App\Exceptions\SavingsException;
use App\Http\Controllers\Controller;
use App\Http\Requests\Members\MemberRequest;
use App\Models\Member;
use App\Models\SavingsEntry;
use App\Support\StoreTime;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

/**
 * Anggota lewat REST API (Tahap 11D, admin dan bendahara): daftar, buat, detail,
 * ubah, dan keluar. Aturan tetap di CreateMember, UpdateMember, dan ExitMember;
 * isinya dipindah dari controller web lama.
 */
class MemberController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q', ''));
        $status = $request->query('status', 'all');
        $like = '%'.str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $q).'%';

        $members = Member::query()
            ->when($q !== '', fn ($query) => $query->where(
                fn ($w) => $w->where('member_number', 'like', $like)->orWhere('name', 'like', $like)
            ))
            ->when(in_array($status, ['active', 'exited'], true), fn ($query) => $query->where('status', $status))
            ->orderBy('member_number')
            ->paginate(20)
            ->withQueryString();

        $balances = Member::balancesFor(collect($members->items())->pluck('id'));

        $members->through(fn (Member $m) => [
            'id' => $m->id,
            'number' => $m->member_number,
            'name' => $m->name,
            'phone' => $m->phone,
            'status' => $m->status->value,
            'status_label' => $m->status->label(),
            'joined_at' => $m->joined_at->toDateString(),
            'balances' => $balances[$m->id],
            // Pendaftaran tidak otomatis menyetor pokok; tandai yang belum membayar.
            'pokok_unpaid' => $m->isActive() && $balances[$m->id]['pokok'] === 0,
        ]);

        return response()->json($members->toArray() + [
            'filters' => ['q' => $q, 'status' => in_array($status, ['active', 'exited'], true) ? $status : 'all'],
        ]);
    }

    public function store(MemberRequest $request, CreateMember $action): JsonResponse
    {
        try {
            $member = $action->handle($request->memberData(), $request->user()->id);
        } catch (SavingsException $e) {
            throw ValidationException::withMessages([$this->field($e) => $e->getMessage()]);
        }

        return response()->json([
            'message' => "Anggota {$member->member_number} terdaftar.",
            'data' => $this->present($member->fresh()),
        ], 201);
    }

    /** Detail anggota untuk buku simpanan dan form ubah: data, saldo, tarif, dan bulan wajib. */
    public function show(Member $member): JsonResponse
    {
        return response()->json(['data' => $this->present($member)]);
    }

    public function update(MemberRequest $request, Member $member, UpdateMember $action): JsonResponse
    {
        try {
            $action->handle($member, $request->memberData(), $request->user()->id);
        } catch (SavingsException $e) {
            throw ValidationException::withMessages(['name' => $e->getMessage()]);
        }

        return response()->json([
            'message' => 'Data anggota disimpan.',
            'data' => $this->present($member->fresh()),
        ]);
    }

    /**
     * Anggota keluar: seluruh saldo ditarik dan status menjadi keluar, semuanya dalam satu
     * transaksi di ExitMember. Gagal di tengah tidak menyisakan penarikan sebagian.
     */
    public function exit(Request $request, Member $member, ExitMember $action): JsonResponse
    {
        $before = $member->balances();

        try {
            $action->handle($member, $request->user()->id);
        } catch (SavingsException $e) {
            throw ValidationException::withMessages(['exit' => $e->getMessage()]);
        }

        return response()->json([
            'message' => "Anggota {$member->member_number} keluar. Semua simpanan ditarik.",
            'data' => $this->present($member->fresh()) + [
                'withdrawn' => array_filter($before, fn (int $v) => $v > 0),
            ],
        ]);
    }

    /** @return array<string, mixed> */
    private function present(Member $member): array
    {
        return [
            'id' => $member->id,
            'number' => $member->member_number,
            'name' => $member->name,
            'phone' => $member->phone,
            'address' => $member->address,
            'status' => $member->status->value,
            'status_label' => $member->status->label(),
            'is_active' => $member->status === MemberStatus::Active,
            'joined_at' => $member->joined_at->toDateString(),
            'exited_at' => $member->exited_at?->toDateString(),
            'balances' => $member->balances(),
            'rates' => [
                'pokok' => (int) config('koperasi.savings.pokok'),
                'wajib' => (int) config('koperasi.savings.wajib'),
                'sukarela_min' => (int) config('koperasi.savings.sukarela_min'),
            ],
            'months' => $this->wajibMonths($member),
        ];
    }

    /** Galat CreateMember: tanggal bergabung di isiannya, sisanya di nama. */
    private function field(SavingsException $e): string
    {
        return str_contains($e->getMessage(), 'Tanggal bergabung') ? 'joined_at' : 'name';
    }

    /**
     * Bulan yang bisa dipilih untuk simpanan wajib (dari bulan bergabung sampai bulan ini),
     * dengan penanda yang sudah dibayar (tidak termasuk yang sudah dibalik).
     *
     * @return array<int, array{value: string, label: string, paid: bool}>
     */
    private function wajibMonths(Member $member): array
    {
        $tz = StoreTime::tz();
        $paid = SavingsEntry::query()
            ->where('member_id', $member->id)
            ->where('savings_type', SavingsType::Wajib)
            ->where('entry_type', SavingsEntryType::Deposit)
            ->whereDoesntHave('reversedBy')
            ->pluck('period')
            ->map(fn ($d) => $d->format('Y-m'))
            ->all();

        $months = [];
        $cursor = now($tz)->startOfMonth();
        $start = $member->joined_at->copy()->startOfMonth()->shiftTimezone($tz);

        // Paling baru di atas, paling banyak 36 bulan agar daftar tidak membengkak.
        while ($cursor->gte($start) && count($months) < 36) {
            $months[] = [
                'value' => $cursor->toDateString(),
                'label' => $cursor->format('m/Y'),
                'paid' => in_array($cursor->format('Y-m'), $paid, true),
            ];
            $cursor = $cursor->copy()->subMonth();
        }

        return $months;
    }
}
