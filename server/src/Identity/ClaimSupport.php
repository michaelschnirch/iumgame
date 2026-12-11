<?php

declare(strict_types=1);

namespace App\Identity;

/**
 * Small helpers for reading untrusted claim values.
 */
final class ClaimSupport
{
    private function __construct()
    {
    }

    /**
     * @param array<array-key, mixed> $data
     */
    public static function string(array $data, string $key): ?string
    {
        $value = $data[$key] ?? null;
        if (\is_int($value)) {
            $value = (string) $value;
        }
        if (!\is_string($value)) {
            return null;
        }
        $value = trim($value);

        return '' === $value ? null : $value;
    }
}
