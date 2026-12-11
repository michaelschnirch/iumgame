<?php

declare(strict_types=1);

namespace App\Security;

use App\Entity\Player;
use App\Identity\ClaimsMapperInterface;
use App\Identity\MissingUserIdException;
use App\Identity\PlayerSynchronizer;
use App\Repository\PlayerRepository;
use App\Security\Oidc\OidcClaims;
use Drenso\OidcBundle\Model\OidcTokens;
use Drenso\OidcBundle\Model\OidcUserData;
use Drenso\OidcBundle\Security\UserProvider\OidcUserProviderInterface;
use Psr\Log\LoggerInterface;
use Symfony\Component\Security\Core\Exception\CustomUserMessageAuthenticationException;
use Symfony\Component\Security\Core\Exception\UnsupportedUserException;
use Symfony\Component\Security\Core\Exception\UserNotFoundException;
use Symfony\Component\Security\Core\User\UserInterface;
use Symfony\Contracts\Service\ResetInterface;

/**
 * Creates or updates the player at every OIDC login and loads players for the session.
 *
 * @implements OidcUserProviderInterface<Player>
 */
final class PlayerUserProvider implements OidcUserProviderInterface, ResetInterface
{
    public const string MESSAGE_MISSING_ID = 'Die Anmeldung hat keine eindeutige Kennung geliefert. Bitte wende dich an deine Lehrkraft.';
    public const string MESSAGE_INCONSISTENT = 'Die Anmeldedaten waren widersprüchlich. Bitte versuche es noch einmal.';

    /** @var array<string, Player> players synchronized in the current request, by OIDC subject */
    private array $synchronized = [];

    public function __construct(
        private readonly ClaimsMapperInterface $claimsMapper,
        private readonly PlayerSynchronizer $synchronizer,
        private readonly PlayerRepository $players,
        private readonly LoggerInterface $logger,
    ) {
    }

    public function ensureUserExists(string $userIdentifier, OidcUserData $userData, OidcTokens $tokens): void
    {
        $idTokenClaims = OidcClaims::fromIdToken($tokens);
        $userInfoClaims = OidcClaims::fromUserInfo($userData);

        // OpenID Connect Core 5.3.2: the userinfo "sub" must match the ID token "sub".
        if (($idTokenClaims['sub'] ?? null) !== $userIdentifier) {
            $this->logger->warning('OIDC login rejected: "sub" of ID token and userinfo differ.');

            throw new CustomUserMessageAuthenticationException(self::MESSAGE_INCONSISTENT);
        }

        try {
            $identity = $this->claimsMapper->map(OidcClaims::merge($idTokenClaims, $userInfoClaims));
        } catch (MissingUserIdException) {
            throw new CustomUserMessageAuthenticationException(self::MESSAGE_MISSING_ID);
        }

        $this->synchronized[$userIdentifier] = $this->synchronizer->synchronize($identity);
    }

    public function loadOidcUser(string $userIdentifier): UserInterface
    {
        return $this->synchronized[$userIdentifier]
            ?? throw new UserNotFoundException('Player has not been synchronized in this request.');
    }

    public function loadUserByIdentifier(string $identifier): UserInterface
    {
        $player = $this->players->findOneBySubjectHash($identifier);
        if (null === $player) {
            $exception = new UserNotFoundException();
            $exception->setUserIdentifier($identifier);

            throw $exception;
        }

        return $player;
    }

    public function refreshUser(UserInterface $user): UserInterface
    {
        if (!$user instanceof Player) {
            throw new UnsupportedUserException(\sprintf('Unsupported user class "%s".', $user::class));
        }

        return $this->loadUserByIdentifier($user->getUserIdentifier());
    }

    public function supportsClass(string $class): bool
    {
        return Player::class === $class || is_subclass_of($class, Player::class);
    }

    public function reset(): void
    {
        $this->synchronized = [];
    }
}
