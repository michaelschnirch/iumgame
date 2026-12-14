<?php

declare(strict_types=1);

namespace App\Identity;

/**
 * Decides from configuration (APP_TEACHER_ROLES, APP_TEACHER_GROUPS) whether a person is a teacher.
 * Comparison ignores case and surrounding spaces; empty configuration grants nothing.
 */
final readonly class TeacherResolver
{
    /** @var list<string> */
    private array $roles;
    /** @var list<string> */
    private array $groups;

    /**
     * @param list<string> $teacherRoles
     * @param list<string> $teacherGroups
     */
    public function __construct(array $teacherRoles, array $teacherGroups)
    {
        $this->roles = self::normalize($teacherRoles);
        $this->groups = self::normalize($teacherGroups);
    }

    public function isTeacher(IdentityData $identity): bool
    {
        foreach ($identity->roles as $role) {
            if (\in_array(mb_strtolower(trim($role)), $this->roles, true)) {
                return true;
            }
        }
        foreach ($identity->groups as $group) {
            if (\in_array(mb_strtolower(trim($group->key)), $this->groups, true)) {
                return true;
            }
        }

        return false;
    }

    /**
     * @param list<string> $values
     *
     * @return list<string>
     */
    private static function normalize(array $values): array
    {
        return array_values(array_filter(array_map(static fn (string $v): string => mb_strtolower(trim($v)), $values), static fn (string $v): bool => '' !== $v));
    }
}
