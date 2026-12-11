<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\QuestProgressRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

/**
 * A solved quest: best number of stars (1–3) and when it was first solved.
 */
#[ORM\Entity(repositoryClass: QuestProgressRepository::class)]
#[ORM\Table(name: 'quest_progress')]
#[ORM\UniqueConstraint(name: 'uniq_progress_player_quest', columns: ['player_id', 'quest_id'])]
class QuestProgress
{
    /** Quest ids as used in game/content, e.g. "e7-q2". */
    public const string QUEST_ID_PATTERN = '/^e(10|[1-9])-q[1-9]$/';

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    public function __construct(
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
        private Player $player,
        #[ORM\Column(length: 16)]
        private string $questId,
        #[ORM\Column(type: Types::SMALLINT)]
        private int $stars,
        #[ORM\Column]
        private \DateTimeImmutable $completedAt,
    ) {
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getPlayer(): Player
    {
        return $this->player;
    }

    public function getQuestId(): string
    {
        return $this->questId;
    }

    public function getStars(): int
    {
        return $this->stars;
    }

    public function getCompletedAt(): \DateTimeImmutable
    {
        return $this->completedAt;
    }

    /** Stars never go down: a weaker second attempt keeps the best result. */
    public function improve(int $stars): void
    {
        $this->stars = max($this->stars, $stars);
    }
}
