<?php

namespace App\Http\Controllers\Api\Admin;

use App\Actions\Users\ChangeUserRole;
use App\Enums\Role;
use App\Exceptions\UserException;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\AccessMap;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Spatie\Permission\Models\Role as SpatieRole;

/**
 * Hak akses lewat REST API (Tahap 11E, admin): tiga peran yang ada, peta akses
 * dari kode (AccessMap), daftar pengguna, dan ganti peran (ChangeUserRole).
 * Tidak pernah membuat peran baru.
 */
class AccessController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $existing = SpatieRole::query()->where('guard_name', 'web')->pluck('name')->all();

        $roles = collect(Role::cases())
            ->filter(fn (Role $r) => in_array($r->value, $existing, true))
            ->map(fn (Role $r) => [
                'value' => $r->value,
                'label' => $r->label(),
                'users' => User::role($r->value)->count(),
                'active_users' => User::role($r->value)->where('is_active', true)->count(),
            ])
            ->values();

        $rows = array_map(fn (array $row) => [
            'key' => $row['key'],
            'label' => $row['label'],
            'roles' => array_map(fn (Role $r) => $r->value, $row['roles']),
        ], AccessMap::rows());

        $users = User::query()
            ->with('roles:id,name')
            ->orderByDesc('is_active')
            ->orderBy('name')
            ->get()
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->getRoleNames()->first(),
                'is_active' => (bool) $u->is_active,
                'is_self' => $u->is($request->user()),
            ]);

        return response()->json(['data' => ['roles' => $roles, 'rows' => $rows, 'users' => $users]]);
    }

    public function update(Request $request, User $user, ChangeUserRole $action): JsonResponse
    {
        $data = $request->validate([
            'role' => ['required', Rule::enum(Role::class), Rule::exists('roles', 'name')->where('guard_name', 'web')],
        ], [], ['role' => 'peran']);

        $role = Role::from($data['role']);

        try {
            $action->handle($user, $role, $request->user());
        } catch (UserException $e) {
            throw ValidationException::withMessages(['role' => $e->getMessage()]);
        }

        return response()->json([
            'message' => "Peran {$user->name} menjadi {$role->label()}.",
            'data' => ['id' => $user->id, 'role' => $user->fresh()->getRoleNames()->first()],
        ]);
    }
}
