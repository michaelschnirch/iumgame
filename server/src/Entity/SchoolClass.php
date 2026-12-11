<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\SchoolClassRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

/**
 * A group from the login provider (e.g. IServ group "klasse.6a") that a teacher uses as game class.
 * Children belong to it through their group membership; nothing is entered by hand.
 */
#[ORM\Entity(repositoryClass: SchoolClassRepository::class)]
#[ORM\Table(name: 'school_class')]
#[ORM\UniqueConstraint(name: 'uniq_school_class_group_key', columns: ['group_key'])]
class SchoolClass
{
    /** Place ids as used in game/content/places.js. */
    public const array PLACE_IDS = ['e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e8', 'e9', 'e10'];

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    /**
     * @param list<string> $unlockedPlaces
     */
    public function __construct(
        #[ORM\Column(length: 100)]
        private string $groupKey,
        #[ORM\Column(length: 100)]
        private string $name,
        #[ORM\Column(type: Types::JSON)]
        private array $unlockedPlaces,
        #[ORM\Column]
        private \DateTimeImmutable $updatedAt,
    ) {
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getGroupKey(): string
    {
        return $this->groupKey;
    }

    public function getName(): string
    {
        return $this->name;
    }

    /**
     * @return list<string>
     */
    public function getUnlockedPlaces(): array
    {
        return $this->unlockedPlaces;
    }

    /**
     * @param list<string> $places only known place ids are kept, in map order
     */
    public function unlock(array $places, string $name, \DateTimeImmutable $at): void
    {
        $this->unlockedPlaces = self::normalizePlaces($places);
        $this->name = $name;
        $this->updatedAt = $at;
    }

    public function getUpdatedAt(): \DateTimeImmutable
    {
        return $this->updatedAt;
    }

    /**
     * @param list<string> $places
     *
     * @return list<string>
     */
    public static function normalizePlaces(array $places): array
    {
        return array_values(array_filter(self::PLACE_IDS, static fn (string $id): bool => \in_array($id, $places, true)));
    }
}
