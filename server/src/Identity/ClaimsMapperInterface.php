<?php

declare(strict_types=1);

namespace App\Identity;

/**
 * Translates the claims of a login into IdentityData. The only place that knows provider claim names.
 */
interface ClaimsMapperInterface
{
    /**
     * @param array<string, mixed> $claims merged claims from ID token and userinfo
     *
     * @throws MissingUserIdException
     */
    public function map(array $claims): IdentityData;

    /**
     * Scopes to request so that the provider delivers the claims used by map().
     *
     * @return list<string>
     */
    public function scopes(): array;
}
