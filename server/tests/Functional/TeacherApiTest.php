<?php

declare(strict_types=1);

namespace App\Tests\Functional;

use App\Tests\Support\OidcWebTestCase;

final class TeacherApiTest extends OidcWebTestCase
{
    /**
     * @param array<string, mixed>|string $body
     */
    private function put(string $url, array|string $body, bool $withHeader = true): void
    {
        $server = ['CONTENT_TYPE' => 'application/json'];
        if ($withHeader) {
            $server['HTTP_X_REQUESTED_WITH'] = 'bitania';
        }
        $this->client->request('PUT', $url, server: $server, content: \is_string($body) ? $body : json_encode($body, \JSON_THROW_ON_ERROR));
    }

    /**
     * Children log in once (so the server knows their groups) and solve quests.
     *
     * @param array<string, array<string, int>> $solved username => questId => stars
     */
    private function childrenPlay(array $solved): void
    {
        foreach ($solved as $username => $quests) {
            $this->client->restart();
            $this->login($username);
            foreach ($quests as $questId => $stars) {
                $this->put('/api/progress/'.$questId, ['stars' => $stars]);
                self::assertResponseIsSuccessful();
            }
        }
        $this->client->restart();
    }

    public function testOnlyTeachersGetAccess(): void
    {
        $this->client->request('GET', '/api/teacher/classes');
        self::assertResponseStatusCodeSame(401);

        $this->login('schueler1');
        $this->client->request('GET', '/api/teacher/classes');
        self::assertResponseStatusCodeSame(403);
        $this->client->request('GET', '/api/teacher/classes/klasse.6a');
        self::assertResponseStatusCodeSame(403);
        $this->put('/api/teacher/classes/klasse.6a', ['unlocked' => ['e7']]);
        self::assertResponseStatusCodeSame(403);
    }

    public function testTeacherSeesOwnGroups(): void
    {
        $this->childrenPlay(['schueler1' => [], 'schueler2' => [], 'schueler3' => []]);
        $this->login('lehrer1');

        $this->client->request('GET', '/api/teacher/classes');
        self::assertResponseIsSuccessful();
        self::assertSame([
            ['key' => 'klasse.6a', 'name' => 'Klasse 6a', 'active' => false, 'unlocked' => [], 'children' => 2],
            ['key' => 'kollegium', 'name' => 'Kollegium', 'active' => false, 'unlocked' => [], 'children' => 0],
        ], $this->json()['groups']);
    }

    public function testTeacherUnlocksPlacesAndChildrenOnlyGetThose(): void
    {
        $this->login('lehrer1');
        $this->put('/api/teacher/classes/klasse.6a', ['unlocked' => ['e7', 'e6', 'e7']]);
        self::assertResponseIsSuccessful();
        self::assertSame(['e6', 'e7'], $this->json()['unlocked']);

        $this->put('/api/teacher/classes/klasse.6a', ['unlocked' => ['e7']]);
        self::assertSame(['e7'], $this->json()['unlocked']);
        self::assertSame(1, (int) $this->entityManager()->getConnection()->fetchOne('SELECT COUNT(*) FROM school_class'));

        $this->client->restart();
        $this->login('schueler1');
        $this->client->request('GET', '/api/me');
        self::assertSame(['e7'], $this->json()['unlocked']);

        // A child whose group is not a game class yet has no limit.
        $this->client->restart();
        $this->login('schueler3');
        $this->client->request('GET', '/api/me');
        self::assertNull($this->json()['unlocked']);
    }

    public function testTeacherSeesProgressOfOwnClassOnly(): void
    {
        $this->childrenPlay([
            'schueler1' => ['e7-q1' => 3, 'e7-q2' => 2],
            'schueler2' => ['e6-q1' => 1],
            'schueler3' => ['e7-q1' => 3],
        ]);

        $this->login('lehrer1');
        $this->client->request('GET', '/api/teacher/classes/klasse.6a');
        self::assertResponseIsSuccessful();
        $class = $this->json();
        self::assertSame('Klasse 6a', $class['name']);
        self::assertFalse($class['active']);
        self::assertSame([
            ['name' => 'Ben', 'progress' => ['e6-q1' => 1]],
            ['name' => 'Mia', 'progress' => ['e7-q1' => 3, 'e7-q2' => 2]],
        ], $class['children']);

        // lehrer1 is not in 6b.
        $this->client->request('GET', '/api/teacher/classes/klasse.6b');
        self::assertResponseStatusCodeSame(403);
        $this->put('/api/teacher/classes/klasse.6b', ['unlocked' => ['e7']]);
        self::assertResponseStatusCodeSame(403);

        $this->client->restart();
        $this->login('lehrer2');
        $this->client->request('GET', '/api/teacher/classes/klasse.6b');
        self::assertSame([['name' => 'Ella', 'progress' => ['e7-q1' => 3]]], $this->json()['children']);
        $this->client->request('GET', '/api/teacher/classes/klasse.6a');
        self::assertResponseStatusCodeSame(403);
    }

    public function testInvalidChangesAreRejected(): void
    {
        $this->login('lehrer1');

        $this->put('/api/teacher/classes/klasse.6a', ['unlocked' => ['e7']], withHeader: false);
        self::assertResponseStatusCodeSame(403);
        $this->put('/api/teacher/classes/klasse.6a', '{kaputt');
        self::assertResponseStatusCodeSame(400);
        foreach ([['unlocked' => 'e7'], ['unlocked' => ['e11']], ['unlocked' => [7]], ['unlocked' => ['a' => 'e7']], []] as $body) {
            $this->put('/api/teacher/classes/klasse.6a', $body);
            self::assertResponseStatusCodeSame(422);
        }
        self::assertSame(0, (int) $this->entityManager()->getConnection()->fetchOne('SELECT COUNT(*) FROM school_class'));
    }

    public function testTeacherMeHasNoLimit(): void
    {
        $this->login('lehrer1');
        $this->client->request('GET', '/api/me');

        self::assertTrue($this->json()['teacher']);
        self::assertNull($this->json()['unlocked']);
    }
}
