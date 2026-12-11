<?php

declare(strict_types=1);

namespace App\Tests\Unit;

use App\Identity\ClaimsMapperFactory;
use App\Identity\GenericClaimsMapper;
use App\Identity\IservClaimsMapper;
use App\Identity\MissingUserIdException;
use PHPUnit\Framework\TestCase;
use Psr\Log\NullLogger;

final class GenericClaimsMapperTest extends TestCase
{
    private function mapper(string $groups = 'groups', string $roles = 'roles'): GenericClaimsMapper
    {
        return new GenericClaimsMapper('sub', $groups, $roles, ['profile', ' groups '], new NullLogger());
    }

    public function testMapsListsOfStrings(): void
    {
        $identity = $this->mapper()->map([
            'sub' => 'abc',
            'name' => 'Pia Probe',
            'groups' => ['6c', 'chor', ''],
            'roles' => ['teacher', 'teacher'],
        ]);

        self::assertSame('abc', $identity->userId);
        self::assertNull($identity->givenName);
        self::assertSame('Pia Probe', $identity->displayName);
        self::assertSame(['6c', 'chor'], array_map(static fn ($g) => $g->key, $identity->groups));
        self::assertSame(['teacher'], $identity->roles);
    }

    public function testMapsListsOfObjectsAndSingleString(): void
    {
        $identity = $this->mapper()->map([
            'sub' => 'abc',
            'groups' => [['id' => 'g1', 'name' => 'Klasse 6c'], ['name' => 'Chor']],
            'roles' => 'teacher',
        ]);

        self::assertSame(['g1', 'Chor'], array_map(static fn ($g) => $g->key, $identity->groups));
        self::assertSame('Klasse 6c', $identity->groups[0]->name);
        self::assertSame(['teacher'], $identity->roles);
    }

    public function testMissingOrUnconfiguredClaimsGiveEmptyLists(): void
    {
        $identity = $this->mapper(groups: '', roles: 'nicht_da')->map(['sub' => 'abc', 'groups' => ['6c']]);

        self::assertSame([], $identity->groups);
        self::assertSame([], $identity->roles);
    }

    public function testRejectsLoginWithoutUserId(): void
    {
        $this->expectException(MissingUserIdException::class);
        $this->mapper()->map(['sub' => '  ']);
    }

    public function testAlwaysRequestsOpenidScope(): void
    {
        self::assertSame(['openid', 'profile', 'groups'], $this->mapper()->scopes());
    }

    public function testFactoryChoosesProfile(): void
    {
        $iserv = new IservClaimsMapper(new NullLogger());
        $generic = $this->mapper();

        self::assertSame($iserv, ClaimsMapperFactory::create('iserv', $iserv, $generic));
        self::assertSame($generic, ClaimsMapperFactory::create(' Generic ', $iserv, $generic));

        $this->expectException(\InvalidArgumentException::class);
        ClaimsMapperFactory::create('moodle', $iserv, $generic);
    }
}
