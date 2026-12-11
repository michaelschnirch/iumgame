<?php

declare(strict_types=1);

namespace App\Identity;

use App\Entity\Player;
use App\Repository\PlayerRepository;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Clock\ClockInterface;

/**
 * Creates or updates the player at every login, storing only the minimum.
 */
final readonly class PlayerSynchronizer
{
    public function __construct(
        private string $issuer,
        private PlayerRepository $players,
        private EntityManagerInterface $em,
        private TeacherResolver $teacherResolver,
        private ClockInterface $clock,
    ) {
    }

    public static function subjectHash(string $issuer, string $userId): string
    {
        return hash('sha256', $issuer."\n".$userId);
    }

    /**
     * First name only: the given name, or the first word of the display name. Never the family name.
     */
    public static function firstName(IdentityData $identity): string
    {
        $name = $identity->givenName ?? explode(' ', $identity->displayName ?? '')[0];
        $name = trim($name);

        return '' === $name ? 'Spieler' : mb_substr($name, 0, 60);
    }

    public function synchronize(IdentityData $identity): Player
    {
        $hash = self::subjectHash($this->issuer, $identity->userId);
        $groups = array_map(static fn (GroupData $g): array => ['key' => mb_substr($g->key, 0, 100), 'name' => mb_substr($g->name, 0, 100)], $identity->groups);
        $teacher = $this->teacherResolver->isTeacher($identity);
        $now = $this->clock->now();

        $player = $this->players->findOneBySubjectHash($hash);
        if (null === $player) {
            $player = new Player($hash, self::firstName($identity), $teacher, $groups, $now);
            $this->em->persist($player);
        } else {
            $player->updateFromLogin(self::firstName($identity), $teacher, $groups, $now);
        }
        $this->em->flush();

        return $player;
    }
}
