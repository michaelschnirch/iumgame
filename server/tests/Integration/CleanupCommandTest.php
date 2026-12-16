<?php

declare(strict_types=1);

namespace App\Tests\Integration;

use App\Entity\Player;
use App\Entity\QuestProgress;
use App\Entity\SchoolClass;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Console\Application;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Tester\CommandTester;

final class CleanupCommandTest extends KernelTestCase
{
    private EntityManagerInterface $em;

    protected function setUp(): void
    {
        self::bootKernel();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        self::assertInstanceOf(EntityManagerInterface::class, $em);
        $this->em = $em;
        $this->em->getConnection()->executeStatement('TRUNCATE quest_progress, player, school_class RESTART IDENTITY CASCADE');

        $now = new \DateTimeImmutable();
        $old = $now->modify('-400 days');
        $a = ['key' => 'klasse.6a', 'name' => 'Klasse 6a'];
        $b = ['key' => 'klasse.6b', 'name' => 'Klasse 6b'];
        $this->player('anna', 'Anna', false, [$a], $now, true);
        $this->player('ben', 'Ben', false, [$a], $now, true);
        $this->player('cem', 'Cem', false, [$b], $now, true);
        $this->player('alt', 'Dora', false, [$b], $old, true);
        $this->player('lehrer', 'Frau Test', true, [$a, $b], $now, false);
        $this->em->persist(new SchoolClass('klasse.6a', 'Klasse 6a', ['e7'], $now));
        $this->em->persist(new SchoolClass('klasse.6b', 'Klasse 6b', ['e7'], $old));
        $this->em->flush();
    }

    /**
     * @param list<array{key: string, name: string}> $groups
     */
    private function player(string $hash, string $name, bool $teacher, array $groups, \DateTimeImmutable $at, bool $progress): void
    {
        $p = new Player(hash('sha256', $hash), $name, $teacher, $groups, $at);
        $this->em->persist($p);
        if ($progress) {
            $this->em->persist(new QuestProgress($p, 'e7-q1', 3, $at));
        }
    }

    /**
     * @param array<string, mixed> $options
     */
    private function runCleanup(array $options): CommandTester
    {
        $tester = new CommandTester((new Application(self::$kernel))->find('app:cleanup'));
        $tester->execute($options);

        return $tester;
    }

    /**
     * @return list<string>
     */
    private function names(): array
    {
        /** @var list<string> $names */
        $names = $this->em->getConnection()->fetchFirstColumn('SELECT display_name FROM player ORDER BY display_name');

        return $names;
    }

    private function rows(string $table): int
    {
        return (int) $this->em->getConnection()->fetchOne('SELECT COUNT(*) FROM '.$table);
    }

    public function testDeletesInactivePlayersWithTheirProgress(): void
    {
        $tester = $this->runCleanup([]);
        self::assertSame(Command::SUCCESS, $tester->getStatusCode());
        self::assertStringContainsString('Deleted 1 player(s)', $tester->getDisplay());
        self::assertSame(['Anna', 'Ben', 'Cem', 'Frau Test'], $this->names());
        self::assertSame(3, $this->rows('quest_progress'));
        self::assertSame(1, $this->rows('school_class'));
    }

    public function testDryRunDeletesNothing(): void
    {
        $tester = $this->runCleanup(['--all-children' => true, '--dry-run' => true]);
        self::assertStringContainsString('Would delete 4 player(s)', $tester->getDisplay());
        self::assertCount(5, $this->names());
        self::assertSame(2, $this->rows('school_class'));
    }

    public function testDeletesOneGroup(): void
    {
        $this->runCleanup(['--group' => 'klasse.6a']);
        self::assertSame(['Cem', 'Dora', 'Frau Test'], $this->names());
        self::assertSame(['klasse.6b'], $this->em->getConnection()->fetchFirstColumn('SELECT group_key FROM school_class'));
    }

    public function testDeletesOneChildOfAGroup(): void
    {
        $this->runCleanup(['--group' => 'klasse.6a', '--name' => 'Ben']);
        self::assertSame(['Anna', 'Cem', 'Dora', 'Frau Test'], $this->names());
        self::assertSame(2, $this->rows('school_class'));
    }

    public function testRefusesAmbiguousName(): void
    {
        $this->player('anna2', 'Anna', false, [['key' => 'klasse.6a', 'name' => 'Klasse 6a']], new \DateTimeImmutable(), false);
        $this->em->flush();
        $tester = $this->runCleanup(['--group' => 'klasse.6a', '--name' => 'Anna']);
        self::assertSame(Command::FAILURE, $tester->getStatusCode());
        self::assertCount(6, $this->names());
    }

    public function testEndOfYearKeepsTeachers(): void
    {
        $this->runCleanup(['--all-children' => true]);
        self::assertSame(['Frau Test'], $this->names());
        self::assertSame(0, $this->rows('quest_progress'));
        self::assertSame(0, $this->rows('school_class'));
    }
}
