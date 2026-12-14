<?php

declare(strict_types=1);

namespace App\Tests\Functional;

use App\Controller\LoginController;
use App\Security\PlayerUserProvider;
use App\Tests\Support\MockUsers;
use App\Tests\Support\OidcWebTestCase;

final class LoginTest extends OidcWebTestCase
{
    public function testLoginStartsAuthorizationCodeFlowWithPkceAndIservScopes(): void
    {
        $url = $this->startLogin();
        parse_str((string) parse_url($url, \PHP_URL_QUERY), $query);

        self::assertStringStartsWith('http://localhost:8080/default/', $url);
        self::assertSame('code', $query['response_type'] ?? null);
        self::assertSame('S256', $query['code_challenge_method'] ?? null);
        self::assertSame('openid profile iserv:uuid iserv:groups iserv:roles', $query['scope'] ?? null);
    }

    public function testChildLogsInAndOnlyMinimalDataIsStored(): void
    {
        $this->login('schueler1');

        self::assertResponseRedirects('/spiel/');
        $player = $this->findPlayer($this->uuidOf('schueler1'));
        self::assertNotNull($player);
        self::assertSame('Mia', $player->getDisplayName());
        self::assertFalse($player->isTeacher());
        self::assertSame([['key' => 'klasse.6a', 'name' => 'Klasse 6a']], $player->getGroupList());

        // No raw provider id, family name or user name in the database.
        $row = $this->entityManager()->getConnection()->fetchAssociative('SELECT * FROM player');
        $dump = json_encode($row, \JSON_THROW_ON_ERROR);
        self::assertStringNotContainsString($this->uuidOf('schueler1'), $dump);
        self::assertStringNotContainsString('Muster', $dump);
        self::assertStringNotContainsString('schueler1', $dump);
    }

    public function testTeacherIsRecognizedByRole(): void
    {
        $this->login('lehrer1');

        self::assertTrue($this->findPlayer($this->uuidOf('lehrer1'))?->isTeacher());
    }

    public function testSecondLoginUpdatesSamePlayer(): void
    {
        $this->login('schueler1');
        $this->client->restart();
        $claims = MockUsers::all()['schueler1']['claims'];
        $claims['given_name'] = 'Mira';
        $this->login('schueler1', $claims);

        self::assertSame(1, (int) $this->entityManager()->getConnection()->fetchOne('SELECT COUNT(*) FROM player'));
        self::assertSame('Mira', $this->findPlayer($this->uuidOf('schueler1'))?->getDisplayName());
    }

    public function testLoginWithoutUuidIsRejectedWithChildFriendlyMessage(): void
    {
        $this->login('ohne-uuid');

        self::assertResponseRedirects('/login/fehler');
        $this->client->followRedirect();
        self::assertResponseStatusCodeSame(401);
        self::assertStringContainsString(htmlspecialchars(PlayerUserProvider::MESSAGE_MISSING_ID), (string) $this->client->getResponse()->getContent());
        self::assertSame(0, (int) $this->entityManager()->getConnection()->fetchOne('SELECT COUNT(*) FROM player'));
    }

    public function testDeniedLoginAtProviderShowsMessage(): void
    {
        $this->client->request('GET', '/login/check?error=access_denied');

        self::assertResponseStatusCodeSame(403);
        self::assertStringContainsString(LoginController::MESSAGE_DENIED, (string) $this->client->getResponse()->getContent());
    }

    public function testMockLoginPageListsAllTestUsers(): void
    {
        $page = (string) file_get_contents(__DIR__.'/../../docker/mock-oidc/login.html');
        foreach (array_keys(MockUsers::all()) as $username) {
            self::assertStringContainsString('value="'.$username.'"', $page);
        }
    }
}
