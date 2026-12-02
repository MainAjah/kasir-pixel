<?php

namespace App\Http\Controllers\Api\Admin;

use App\Actions\Users\SaveUser;
use App\Actions\Users\SetUserActive;
use App\Enums\Role;
use App\Exceptions\UserException;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UserRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

/**
 * Kelola pengguna lewat REST API (Tahap 11E, admin): daftar, tambah, detail, ubah,
 * aktif/nonaktif. Aturan tetap di SaveUser, ChangeUserRole, dan SetUserActive
 * (tidak bisa menonaktifkan atau mengubah peran sendiri, minimal satu admin aktif).
 */
class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $users = User::query()
            ->with('roles:id,name')
            ->orderByDesc('is_active')
            ->orderBy('name')
            ->paginate(20)
            ->through(fn (User $u) => $this->present($u, $request->user()));

        return response()->json($users->toArray() + ['roles' => self::roleOptions()]);
    }

    public function show(Request $request, User $user): JsonResponse
    {
        return response()->json(['data' => $this->present($user, $request->user()), 'roles' => self::roleOptions()]);
    }

    public function store(UserRequest $request, SaveUser $action): JsonResponse
    {
        $user = $action->handle(null, $request->validated(), $request->user());

        return response()->json([
            'message' => "Pengguna {$user->name} ditambahkan.",
            'data' => $this->present($user->fresh(), $request->user()),
        ], 201);
    }

    public function update(UserRequest $request, User $user, SaveUser $action): JsonResponse
    {
        try {
            $action->handle($user, $request->validated(), $request->user());
        } catch (UserException $e) {
            throw ValidationException::withMessages(['role' => $e->getMessage()]);
        }

        return response()->json([
            'message' => "Pengguna {$user->name} diperbarui.",
            'data' => $this->present($user->fresh(), $request->user()),
        ]);
    }

    public function deactivate(Request $request, User $user, SetUserActive $action): JsonResponse
    {
        return $this->setActive($request, $user, false, $action);
    }

    public function activate(Request $request, User $user, SetUserActive $action): JsonResponse
    {
        return $this->setActive($request, $user, true, $action);
    }

    private function setActive(Request $request, User $user, bool $active, SetUserActive $action): JsonResponse
    {
        try {
            $action->handle($user, $active, $request->user());
        } catch (UserException $e) {
            throw ValidationException::withMessages(['is_active' => $e->getMessage()]);
        }

        return response()->json([
            'message' => $active ? "{$user->name} diaktifkan." : "{$user->name} dinonaktifkan.",
            'data' => $this->present($user->fresh(), $request->user()),
        ]);
    }

    /** @return array<string, mixed> */
    private function present(User $user, User $actor): array
    {
        $role = $user->getRoleNames()->first();

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $role,
            'role_label' => Role::tryFrom((string) $role)?->label() ?? '-',
            'is_active' => (bool) $user->is_active,
            'is_self' => $user->is($actor),
        ];
    }

    /** @return list<array{value: string, label: string}> */
    public static function roleOptions(): array
    {
        return array_map(fn (Role $r) => ['value' => $r->value, 'label' => $r->label()], Role::cases());
    }
}
