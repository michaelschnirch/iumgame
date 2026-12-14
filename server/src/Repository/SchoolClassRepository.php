<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\SchoolClass;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<SchoolClass>
 */
class SchoolClassRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, SchoolClass::class);
    }

    public function findOneByGroupKey(string $groupKey): ?SchoolClass
    {
        return $this->findOneBy(['groupKey' => $groupKey]);
    }

    /**
     * @param list<string> $groupKeys
     *
     * @return list<SchoolClass>
     */
    public function findByGroupKeys(array $groupKeys): array
    {
        if ([] === $groupKeys) {
            return [];
        }

        return $this->findBy(['groupKey' => $groupKeys], ['name' => 'ASC']);
    }
}
