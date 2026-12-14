<?php

declare(strict_types=1);

namespace App\Tests\Unit;

use App\Identity\IservClaimsMapper;
use App\Identity\MissingUserIdException;
use App\Tests\Support\MockUsers;
use PHPUnit\Framework\TestCase;
use Psr\Log\NullLogger;

final class IservClaimsMapperTest extends TestCase
{
    public function testMapsClaimsOfMockTeacher(): void
    {
        $identity = (new IservClaimsMapper(new NullLogger()))->map(MockUsers::claims('lehrer1'));

        self::assertSame('b1b2c3d4-0000-4000-8000-000000000201', $identity->userId);
        self::assertSame('Tom', $identity->givenName);
        self::assertSame(['klasse.6a', 'kollegium'], array_map(static fn ($g) => $g->key, $identity->groups));
        self::assertSame('Klasse 6a', $identity->groups[0]->name);
        self::assertSame(['ROLE_TEACHER'], $identity->roles);
    }

    public function testAcceptsGroupsAsListAndUuidFallback(): void
    {
        $identity = (new IservClaimsMapper(new NullLogger()))->map([
            'uuid' => 'u-1',
            'iserv:groups' => [['id' => 'x', 'act' => '6b', 'name' => 'Klasse 6b']],
            'iserv:roles' => [],
        ]);

        self::assertSame('u-1', $identity->userId);
        self::assertSame('6b', $identity->groups[0]->key);
    }

    public function testUnexpectedStructuresGiveNoGroupsAndRoles(): void
    {
        $identity = (new IservClaimsMapper(new NullLogger()))->map([
            'iserv:uuid' => 'u-2',
            'iserv:groups' => 'kaputt',
            'iserv:roles' => ['a' => ['id' => 'ROLE_TEACHER']],
        ]);

        self::assertSame([], $identity->groups);
        self::assertSame([], $identity->roles);
    }

    public function testRejectsLoginWithoutUuid(): void
    {
        $this->expectException(MissingUserIdException::class);
        (new IservClaimsMapper(new NullLogger()))->map(MockUsers::claims('ohne-uuid'));
    }

    public function testRequestsIservScopes(): void
    {
        self::assertSame(['openid', 'profile', 'iserv:uuid', 'iserv:groups', 'iserv:roles'], (new IservClaimsMapper(new NullLogger()))->scopes());
    }
}
