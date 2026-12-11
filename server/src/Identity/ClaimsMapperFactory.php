<?php

declare(strict_types=1);

namespace App\Identity;

/**
 * Chooses the claims mapper by OIDC_PROFILE.
 */
final class ClaimsMapperFactory
{
    public static function create(string $profile, IservClaimsMapper $iserv, GenericClaimsMapper $generic): ClaimsMapperInterface
    {
        return match (strtolower(trim($profile))) {
            'iserv' => $iserv,
            'generic' => $generic,
            default => throw new \InvalidArgumentException(\sprintf('OIDC_PROFILE "%s" is unknown. Use "iserv" or "generic".', $profile)),
        };
    }
}
