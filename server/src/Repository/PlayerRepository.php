<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\Player;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Player>
 */
class PlayerRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Player::class);
    }

    public function findOneBySubjectHash(string $hash): ?Player
    {
        return $this->findOneBy(['subjectHash' => $hash]);
    }

    /**
     * Children (not teachers) whose last login listed the given group, ordered by first name.
     *
     * @return list<Player>
     */
    public function findChildrenInGroup(string $groupKey): array
    {
        $ids = $this->getEntityManager()->getConnection()->fetchFirstColumn(
            'SELECT id FROM player WHERE teacher = false AND CAST(group_list AS jsonb) @> CAST(:needle AS jsonb)',
            ['needle' => json_encode([['key' => $groupKey]], \JSON_THROW_ON_ERROR)],
        );
        if ([] === $ids) {
            return [];
        }

        return $this->findBy(['id' => $ids], ['displayName' => 'ASC', 'id' => 'ASC']);
    }
}
