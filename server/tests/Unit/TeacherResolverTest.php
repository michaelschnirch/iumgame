<?php

declare(strict_types=1);

namespace App\Tests\Unit;

use App\Identity\GroupData;
use App\Identity\IdentityData;
use App\Identity\PlayerSynchronizer;
use App\Identity\TeacherResolver;
use PHPUnit\Framework\TestCase;

final class TeacherResolverTest extends TestCase
{
    /**
     * @param list<string> $roles
     * @param list<string> $groups
     */
    private function identity(array $roles = [], array $groups = [], ?string $given = null, ?string $name = null): IdentityData
    {
        return new IdentityData('id', $given, $name, array_map(static fn (string $g) => new GroupData($g, $g), $groups), $roles);
    }

    public function testTeacherByRoleOrGroup(): void
    {
        $resolver = new TeacherResolver([' role_teacher '], ['Kollegium']);

        self::assertTrue($resolver->isTeacher($this->identity(roles: ['ROLE_TEACHER'])));
        self::assertTrue($resolver->isTeacher($this->identity(groups: ['kollegium'])));
        self::assertFalse($resolver->isTeacher($this->identity(roles: ['ROLE_STUDENT'], groups: ['klasse.6a'])));
    }

    public function testEmptyConfigurationGrantsNothing(): void
    {
        self::assertFalse((new TeacherResolver([''], []))->isTeacher($this->identity(roles: [''], groups: [''])));
    }

    public function testOnlyFirstNameIsKept(): void
    {
        self::assertSame('Mia', PlayerSynchronizer::firstName($this->identity(given: 'Mia', name: 'Mia Muster')));
        self::assertSame('Ben', PlayerSynchronizer::firstName($this->identity(name: 'Ben Beispiel')));
        self::assertSame('Spieler', PlayerSynchronizer::firstName($this->identity()));
    }

    public function testSubjectHashDependsOnIssuer(): void
    {
        $a = PlayerSynchronizer::subjectHash('https://a.example', 'x');
        self::assertSame(64, \strlen($a));
        self::assertNotSame($a, PlayerSynchronizer::subjectHash('https://b.example', 'x'));
    }
}
