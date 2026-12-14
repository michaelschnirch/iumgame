<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\PlayerRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Security\Core\User\UserInterface;

/**
 * A person who logged in. Stores only what the game needs (data minimization):
 * a hashed identifier, the first name, teacher yes/no and the group keys for class views.
 * No family name, no e-mail address.
 */
#[ORM\Entity(repositoryClass: PlayerRepository::class)]
#[ORM\Table(name: 'player')]
#[ORM\UniqueConstraint(name: 'uniq_player_subject_hash', columns: ['subject_hash'])]
class Player implements UserInterface
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    /**
     * @param list<array{key: string, name: string}> $groupList
     */
    public function __construct(
        /** sha256 of issuer and provider user id: no raw provider ids in the database. */
        #[ORM\Column(length: 64)]
        private string $subjectHash,
        #[ORM\Column(length: 60)]
        private string $displayName,
        #[ORM\Column]
        private bool $teacher,
        #[ORM\Column(type: Types::JSON)]
        private array $groupList,
        #[ORM\Column]
        private \DateTimeImmutable $lastLoginAt,
    ) {
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getSubjectHash(): string
    {
        return $this->subjectHash;
    }

    public function getDisplayName(): string
    {
        return $this->displayName;
    }

    public function isTeacher(): bool
    {
        return $this->teacher;
    }

    /**
     * @return list<array{key: string, name: string}>
     */
    public function getGroupList(): array
    {
        return $this->groupList;
    }

    public function getLastLoginAt(): \DateTimeImmutable
    {
        return $this->lastLoginAt;
    }

    /**
     * @param list<array{key: string, name: string}> $groupList
     */
    public function updateFromLogin(string $displayName, bool $teacher, array $groupList, \DateTimeImmutable $at): void
    {
        $this->displayName = $displayName;
        $this->teacher = $teacher;
        $this->groupList = $groupList;
        $this->lastLoginAt = $at;
    }

    public function getUserIdentifier(): string
    {
        return $this->subjectHash;
    }

    public function getRoles(): array
    {
        return $this->teacher ? ['ROLE_PLAYER', 'ROLE_TEACHER'] : ['ROLE_PLAYER'];
    }

    public function eraseCredentials(): void
    {
    }
}
