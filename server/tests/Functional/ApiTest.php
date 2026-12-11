<?php

declare(strict_types=1);

namespace App\Tests\Functional;

use App\Tests\Support\OidcWebTestCase;

final class ApiTest extends OidcWebTestCase
{
    /**
     * @param array<string, mixed>|string $body
     */
    private function put(string $questId, array|string $body, bool $withHeader = true): void
    {
        $server = ['CONTENT_TYPE' => 'application/json'];
        if ($withHeader) {
            $server['HTTP_X_REQUESTED_WITH'] = 'bitania';
        }
        $this->client->request('PUT', '/api/progress/'.$questId, server: $server, content: \is_string($body) ? $body : json_encode($body, \JSON_THROW_ON_ERROR));
    }

    public function testMeWithoutLoginOffersLogin(): void
    {
        $this->client->request('GET', '/api/me');

        self::assertResponseStatusCodeSame(401);
        self::assertSame(['loggedIn' => false, 'loginUrl' => '/login', 'loginLabel' => 'Mit IServ anmelden'], $this->json());
        self::assertStringContainsString('no-store', (string) $this->client->getResponse()->headers->get('Cache-Control'));
    }

    public function testSavingWithoutLoginIsRefused(): void
    {
        $this->put('e7-q1', ['stars' => 3]);

        self::assertResponseStatusCodeSame(401);
    }

    public function testProgressIsSavedAndNeverGetsWorse(): void
    {
        $this->login('schueler1');

        $this->put('e7-q1', ['stars' => 2]);
        self::assertResponseIsSuccessful();
        self::assertSame(['questId' => 'e7-q1', 'stars' => 2], $this->json());

        $this->put('e7-q1', ['stars' => 1]);
        self::assertSame(2, $this->json()['stars']);

        $this->put('e7-q1', ['stars' => 3]);
        $this->put('e6-q2', ['stars' => 1]);

        $this->client->request('GET', '/api/me');
        self::assertResponseIsSuccessful();
        $me = $this->json();
        self::assertTrue($me['loggedIn']);
        self::assertSame('Mia', $me['name']);
        self::assertFalse($me['teacher']);
        self::assertSame(['e6-q2' => ['stars' => 1], 'e7-q1' => ['stars' => 3]], $me['progress']);
        self::assertSame('/logout', $me['logoutUrl']);
        self::assertIsString($me['logoutToken']);
    }

    public function testProgressIsSeparatedPerPlayer(): void
    {
        $this->login('schueler1');
        $this->put('e7-q2', ['stars' => 3]);

        $this->client->restart();
        $this->login('schueler2');
        $this->client->request('GET', '/api/me');

        self::assertSame('Ben', $this->json()['name']);
        self::assertSame([], $this->json()['progress']);
    }

    public function testWriteNeedsCustomHeader(): void
    {
        $this->login('schueler1');
        $this->put('e7-q1', ['stars' => 3], withHeader: false);

        self::assertResponseStatusCodeSame(403);
    }

    public function testInvalidInputIsRejected(): void
    {
        $this->login('schueler1');

        $this->put('e11-q1', ['stars' => 3]);
        self::assertResponseStatusCodeSame(404);
        $this->put('e7-x', ['stars' => 3]);
        self::assertResponseStatusCodeSame(404);
        $this->put('e7-q1', '{kaputt');
        self::assertResponseStatusCodeSame(400);
        foreach ([0, 4, '3', null] as $stars) {
            $this->put('e7-q1', ['stars' => $stars]);
            self::assertResponseStatusCodeSame(422);
        }
        self::assertSame(0, (int) $this->entityManager()->getConnection()->fetchOne('SELECT COUNT(*) FROM quest_progress'));
    }

    public function testLogoutNeedsTokenAndEndsSession(): void
    {
        $this->login('schueler1');
        $this->client->request('GET', '/api/me');
        $token = $this->json()['logoutToken'];

        $this->client->request('POST', '/logout', ['_csrf_token' => 'falsch']);
        $this->client->request('GET', '/api/me');
        self::assertResponseIsSuccessful();

        $this->client->request('POST', '/logout', ['_csrf_token' => $token]);
        self::assertResponseRedirects('/spiel/');
        $this->client->request('GET', '/api/me');
        self::assertResponseStatusCodeSame(401);
    }

    public function testHomeLeadsToGame(): void
    {
        $this->client->request('GET', '/');

        self::assertResponseRedirects('/spiel/');
    }
}
