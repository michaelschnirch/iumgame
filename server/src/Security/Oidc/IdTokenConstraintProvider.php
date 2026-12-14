<?php

declare(strict_types=1);

namespace App\Security\Oidc;

use Drenso\OidcBundle\Enum\OidcTokenType;
use Drenso\OidcBundle\OidcTokenConstraintProviderInterface;
use Lcobucci\JWT\Token;
use Lcobucci\JWT\UnencryptedToken;
use Lcobucci\JWT\Validation\Constraint;
use Lcobucci\JWT\Validation\ConstraintViolation;

/**
 * Additional checks for the ID token on top of the bundle's checks (signature, iss, aud, nonce, time window).
 *
 * The bundle validates the time window loosely: a token without "exp" would pass.
 * An ID token must contain "exp" (OpenID Connect Core 1.0, section 2).
 */
final class IdTokenConstraintProvider implements OidcTokenConstraintProviderInterface, Constraint
{
    public function getAdditionalConstraints(OidcTokenType $tokenType): array
    {
        return OidcTokenType::ID === $tokenType ? [$this] : [];
    }

    public function assert(Token $token): void
    {
        if (!$token instanceof UnencryptedToken || !$token->claims()->has(Token\RegisteredClaims::EXPIRATION_TIME)) {
            throw ConstraintViolation::error('The ID token has no expiration time ("exp").', $this);
        }
    }
}
