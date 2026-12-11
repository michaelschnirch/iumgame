<?php

declare(strict_types=1);

namespace App\Security\Oidc;

use Drenso\OidcBundle\Exception\OidcConfigurationResolveException;
use Drenso\OidcBundle\OidcWellKnownParserInterface;

/**
 * Ensures the discovery document belongs to the configured issuer (OpenID Connect Discovery 1.0, section 4.3).
 *
 * The OIDC bundle validates the "iss" claim of tokens against the issuer of the discovery document,
 * so this check binds token validation to OIDC_ISSUER.
 *
 * Outside dev/test, the issuer and all endpoints must use https (the mock server in dev/test uses http).
 */
final readonly class IssuerCheckingWellKnownParser implements OidcWellKnownParserInterface
{
    private const array ENDPOINTS = ['authorization_endpoint', 'token_endpoint', 'userinfo_endpoint', 'jwks_uri', 'end_session_endpoint'];

    public function __construct(
        private string $expectedIssuer,
        private bool $requireHttps = true,
    ) {
    }

    public function parseWellKnown(array $config): array
    {
        $issuer = $config['issuer'] ?? null;
        if (!\is_string($issuer) || $issuer !== $this->expectedIssuer) {
            throw new OidcConfigurationResolveException(\sprintf('The issuer of the discovery document (%s) does not match OIDC_ISSUER (%s).', \is_string($issuer) ? $issuer : 'missing', $this->expectedIssuer));
        }

        if ($this->requireHttps) {
            foreach (['issuer', ...self::ENDPOINTS] as $key) {
                $url = $config[$key] ?? null;
                if (null !== $url && (!\is_string($url) || !str_starts_with($url, 'https://'))) {
                    throw new OidcConfigurationResolveException(\sprintf('The discovery value "%s" must be an https URL.', $key));
                }
            }
        }

        return $config;
    }
}
