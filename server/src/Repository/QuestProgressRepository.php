<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\Player;
use App\Entity\QuestProgress;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<QuestProgress>
 */
class QuestProgressRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, QuestProgress::class);
    }

    /**
     * @return list<QuestProgress>
     */
    public function findByPlayer(Player $player): array
    {
        return $this->findBy(['player' => $player], ['questId' => 'ASC']);
    }

    public function findOneByPlayerAndQuest(Player $player, string $questId): ?QuestProgress
    {
        return $this->findOneBy(['player' => $player, 'questId' => $questId]);
    }

    /**
     * @param list<Player> $players
     *
     * @return list<QuestProgress>
     */
    public function findByPlayers(array $players): array
    {
        if ([] === $players) {
            return [];
        }

        return $this->findBy(['player' => $players]);
    }
}
