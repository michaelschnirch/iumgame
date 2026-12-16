<?php

declare(strict_types=1);

namespace App\Command;

use App\Repository\PlayerRepository;
use Doctrine\DBAL\ArrayParameterType;
use Doctrine\DBAL\Connection;
use Psr\Clock\ClockInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\DependencyInjection\Attribute\Autowire;

/**
 * Deletes stored data according to the deletion policy (docs/DATENSCHUTZ.md).
 *
 * Modes (one per run):
 *   default            players not logged in for --inactive-days (meant for a daily cron job)
 *   --group=KEY        all children of one group and the class settings (class leaves the game)
 *   --group --name     one child of a group (e.g. a parent objects); must be unambiguous
 *   --all-children     end of the school year: every child and every class setting
 * Quest progress is removed together with the player (ON DELETE CASCADE).
 */
#[AsCommand(name: 'app:cleanup', description: 'Delete stored data according to the deletion policy')]
final class CleanupCommand extends Command
{
    public function __construct(
        private readonly Connection $connection,
        private readonly PlayerRepository $players,
        private readonly ClockInterface $clock,
        #[Autowire('%env(int:APP_RETENTION_DAYS)%')]
        private readonly int $retentionDays,
    ) {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this
            ->addOption('inactive-days', null, InputOption::VALUE_REQUIRED, 'Delete players whose last login is older than this many days (default: APP_RETENTION_DAYS)')
            ->addOption('group', null, InputOption::VALUE_REQUIRED, 'Delete all children of this group (group key as stored, e.g. "klasse.6a") and its class settings')
            ->addOption('name', null, InputOption::VALUE_REQUIRED, 'With --group: delete only the child with this first name')
            ->addOption('all-children', null, InputOption::VALUE_NONE, 'Delete every child and every class setting (end of school year); teachers stay')
            ->addOption('dry-run', null, InputOption::VALUE_NONE, 'Only show what would be deleted');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $dryRun = (bool) $input->getOption('dry-run');
        $group = $input->getOption('group');
        $name = $input->getOption('name');

        if (null !== $name && null === $group) {
            $io->error('--name only works together with --group.');

            return Command::INVALID;
        }
        if (null !== $group && $input->getOption('all-children')) {
            $io->error('Use either --group or --all-children.');

            return Command::INVALID;
        }

        if ($input->getOption('all-children')) {
            $players = (int) $this->connection->fetchOne('SELECT COUNT(*) FROM player WHERE teacher = false');
            $classes = (int) $this->connection->fetchOne('SELECT COUNT(*) FROM school_class');
            if (!$dryRun) {
                $this->connection->transactional(static function (Connection $c): void {
                    $c->executeStatement('DELETE FROM player WHERE teacher = false');
                    $c->executeStatement('DELETE FROM school_class');
                });
            }

            return $this->report($io, $dryRun, $players, $classes);
        }

        if (\is_string($group)) {
            $children = $this->players->findChildrenInGroup($group);
            if (\is_string($name)) {
                $children = array_values(array_filter($children, static fn ($p): bool => $p->getDisplayName() === $name));
                if (\count($children) > 1) {
                    $io->error(\sprintf('%d children named "%s" in this group. Nothing was deleted; please ask the IServ admin to rename one.', \count($children), $name));

                    return Command::FAILURE;
                }
            }
            $ids = array_map(static fn ($p): ?int => $p->getId(), $children);
            $classes = null === $name ? (int) $this->connection->fetchOne('SELECT COUNT(*) FROM school_class WHERE group_key = ?', [$group]) : 0;
            if (!$dryRun) {
                $this->connection->transactional(static function (Connection $c) use ($ids, $group, $name): void {
                    if ([] !== $ids) {
                        $c->executeStatement('DELETE FROM player WHERE id IN (?)', [$ids], [ArrayParameterType::INTEGER]);
                    }
                    if (null === $name) {
                        $c->executeStatement('DELETE FROM school_class WHERE group_key = ?', [$group]);
                    }
                });
            }

            return $this->report($io, $dryRun, \count($ids), $classes);
        }

        $days = $input->getOption('inactive-days') ?? $this->retentionDays;
        if (!is_numeric($days) || (int) $days < 1) {
            $io->error('--inactive-days must be a positive number.');

            return Command::INVALID;
        }
        $cutoff = $this->clock->now()->modify(\sprintf('-%d days', (int) $days))->format('Y-m-d H:i:s');
        $players = (int) $this->connection->fetchOne('SELECT COUNT(*) FROM player WHERE last_login_at < ?', [$cutoff]);
        $classes = (int) $this->connection->fetchOne('SELECT COUNT(*) FROM school_class WHERE updated_at < ?', [$cutoff]);
        if (!$dryRun) {
            $this->connection->transactional(static function (Connection $c) use ($cutoff): void {
                $c->executeStatement('DELETE FROM player WHERE last_login_at < ?', [$cutoff]);
                $c->executeStatement('DELETE FROM school_class WHERE updated_at < ?', [$cutoff]);
            });
        }

        return $this->report($io, $dryRun, $players, $classes);
    }

    private function report(SymfonyStyle $io, bool $dryRun, int $players, int $classes): int
    {
        $io->success(\sprintf(
            '%s %d player(s) with their progress and %d class setting(s).',
            $dryRun ? 'Would delete' : 'Deleted',
            $players,
            $classes,
        ));

        return Command::SUCCESS;
    }
}
