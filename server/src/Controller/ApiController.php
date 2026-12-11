<?php

declare(strict_types=1);

namespace App\Controller;

use App\Entity\Player;
use App\Entity\QuestProgress;
use App\Entity\SchoolClass;
use App\Repository\QuestProgressRepository;
use App\Repository\SchoolClassRepository;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Clock\ClockInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Csrf\CsrfTokenManagerInterface;
use Symfony\Component\Security\Http\Attribute\IsGranted;

/**
 * JSON interface for the game: who is logged in, saving progress.
 *
 * Write requests need the header "X-Requested-With: bitania". Browsers send custom headers only
 * from the same origin (no CORS here), so other sites cannot write progress (CSRF protection).
 */
#[Route('/api')]
final class ApiController extends AbstractController
{
    public const string WRITE_HEADER = 'X-Requested-With';
    public const string WRITE_HEADER_VALUE = 'bitania';

    public function __construct(
        private readonly string $loginLabel,
        private readonly QuestProgressRepository $progress,
        private readonly SchoolClassRepository $classes,
        private readonly EntityManagerInterface $em,
        private readonly ClockInterface $clock,
    ) {
    }

    #[Route('/me', name: 'api_me', methods: ['GET'])]
    #[IsGranted('PUBLIC_ACCESS')]
    public function me(CsrfTokenManagerInterface $csrf): JsonResponse
    {
        $player = $this->getUser();
        if (!$player instanceof Player) {
            return $this->noStore(new JsonResponse([
                'loggedIn' => false,
                'loginUrl' => $this->generateUrl('app_login'),
                'loginLabel' => $this->loginLabel,
            ], Response::HTTP_UNAUTHORIZED));
        }

        $progress = [];
        foreach ($this->progress->findByPlayer($player) as $entry) {
            $progress[$entry->getQuestId()] = ['stars' => $entry->getStars()];
        }

        return $this->noStore(new JsonResponse([
            'loggedIn' => true,
            'name' => $player->getDisplayName(),
            'teacher' => $player->isTeacher(),
            'logoutUrl' => $this->generateUrl('app_logout'),
            'logoutToken' => $csrf->getToken('logout')->getValue(),
            'progress' => (object) $progress,
            'unlocked' => $this->unlockedPlaces($player),
        ]));
    }

    #[Route('/progress/{questId}', name: 'api_progress_save', methods: ['PUT'])]
    #[IsGranted('PUBLIC_ACCESS')]
    public function save(string $questId, Request $request): JsonResponse
    {
        $player = $this->getUser();
        if (!$player instanceof Player) {
            return $this->error('Nicht angemeldet.', Response::HTTP_UNAUTHORIZED);
        }
        if (self::WRITE_HEADER_VALUE !== $request->headers->get(self::WRITE_HEADER)) {
            return $this->error('Anfrage nicht erlaubt.', Response::HTTP_FORBIDDEN);
        }
        if (1 !== preg_match(QuestProgress::QUEST_ID_PATTERN, $questId)) {
            return $this->error('Unbekannte Aufgabe.', Response::HTTP_NOT_FOUND);
        }

        try {
            $body = json_decode($request->getContent(), true, 4, \JSON_THROW_ON_ERROR);
        } catch (\JsonException) {
            return $this->error('Ungültige Daten.', Response::HTTP_BAD_REQUEST);
        }
        $stars = \is_array($body) ? ($body['stars'] ?? null) : null;
        if (!\is_int($stars) || $stars < 1 || $stars > 3) {
            return $this->error('Sterne müssen 1, 2 oder 3 sein.', Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $entry = $this->progress->findOneByPlayerAndQuest($player, $questId);
        if (null === $entry) {
            $entry = new QuestProgress($player, $questId, $stars, $this->clock->now());
            $this->em->persist($entry);
        } else {
            $entry->improve($stars);
        }

        try {
            $this->em->flush();
        } catch (UniqueConstraintViolationException) {
            // Two tabs saved the same quest at once: the other request won, the result is stored.
            return $this->error('Bitte noch einmal versuchen.', Response::HTTP_CONFLICT);
        }

        return $this->noStore(new JsonResponse(['questId' => $questId, 'stars' => $entry->getStars()]));
    }

    /**
     * Places a child may play: everything its classes unlocked. Null means no limit
     * (teachers, and children whose group is not used as a game class yet).
     *
     * @return list<string>|null
     */
    private function unlockedPlaces(Player $player): ?array
    {
        if ($player->isTeacher()) {
            return null;
        }
        $classes = $this->classes->findByGroupKeys(array_column($player->getGroupList(), 'key'));
        if ([] === $classes) {
            return null;
        }

        return SchoolClass::normalizePlaces(array_merge(...array_map(static fn (SchoolClass $c): array => $c->getUnlockedPlaces(), $classes)));
    }

    private function error(string $message, int $status): JsonResponse
    {
        return $this->noStore(new JsonResponse(['error' => $message], $status));
    }

    private function noStore(JsonResponse $response): JsonResponse
    {
        $response->headers->set('Cache-Control', 'no-store, private');

        return $response;
    }
}
