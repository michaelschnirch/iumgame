<?php

declare(strict_types=1);

namespace App\Identity;

/**
 * A group of the logged-in person as delivered by the login provider.
 */
final readonly class GroupData
{
    public function __construct(
        /** Stable technical name, e.g. IServ account name "6b". */
        public string $key,
        /** Display name, e.g. "Klasse 6b". */
        public string $name,
    ) {
    }
}
