<?php

declare(strict_types=1);

namespace App\Tests\Support;

use App\Entity\Player;
use App\Identity\PlayerSynchronizer;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\HttpClient\HttpClient;

/**
 * Functional tests that log in against the mock OIDC server (pattern from the Klassenfahrten-App).
 *
 * The app runs in-process (KernelBrowser); the mock runs as a real HTTP service on localhost:8080
 * (Docker Compose or CI service container). The browser part at the mock is played with an HTTP client.
 */
abstract class OidcWebTestCase extends WebTestCase
{
    protected KernelBrowser $client;

    protected function setUp(): void
    {
        $this->client = static::createClient();
        $this->entityManager()->getConnection()->executeStatement('TRUNCATE quest_progress, player, school_class RESTART IDENTITY CASCADE');
    }

    protected function entityManager(): EntityManagerInterface
    {
        $em = static::getContainer()->get(EntityManagerInterface::class);
        self::assertInstanceOf(EntityManagerInterface::class, $em);

        return $em;
    }

    protected function startLogin(): string
    {
        $this->client->request('GET', '/login');
        self::assertResponseStatusCodeSame(302);

        return (string) $this->client->getResponse()->headers->get('Location');
    }

    /**
     * @param array<string, mixed>|null $claims claims instead of the user's claims from users.json
     */
    protected function authorizeAtMock(string $authorizationUrl, string $username, ?array $claims = null): string
    {
        $claims ??= MockUsers::all()[$username]['claims'];

        $response = HttpClient::create()->request('POST', $authorizationUrl, [
            'body' => ['username' => $username, 'claims' => json_encode($claims, \JSON_THROW_ON_ERROR)],
            'max_redirects' => 0,
        ]);
        self::assertSame(302, $response->getStatusCode(), 'The mock OIDC server did not accept the login.');

        return $response->getHeaders(false)['location'][0];
    }

    /**
     * Complete login: app -> mock -> callback to the app. Does not follow the final redirect.
     *
     * @param array<string, mixed>|null $claims
     */
    protected function login(string $username, ?array $claims = null): void
    {
        $this->client->request('GET', $this->authorizeAtMock($this->startLogin(), $username, $claims));
    }

    protected function findPlayer(string $userId): ?Player
    {
        $this->entityManager()->clear();
        $issuer = $_SERVER['OIDC_ISSUER'] ?? null;
        self::assertIsString($issuer);

        return $this->entityManager()->getRepository(Player::class)
            ->findOneBy(['subjectHash' => PlayerSynchronizer::subjectHash($issuer, $userId)]);
    }

    protected function uuidOf(string $username): string
    {
        $uuid = MockUsers::all()[$username]['claims']['iserv:uuid'] ?? null;
        self::assertIsString($uuid);

        return $uuid;
    }

    /**
     * @return array<string, mixed>
     */
    protected function json(): array
    {
        $data = json_decode((string) $this->client->getResponse()->getContent(), true, flags: \JSON_THROW_ON_ERROR);
        self::assertIsArray($data);

        return $data;
    }
}
