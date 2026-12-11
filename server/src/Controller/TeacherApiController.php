<?php

declare(strict_types=1);

namespace App\Controller;

use App\Entity\Player;
use App\Entity\SchoolClass;
use App\Repository\PlayerRepository;
use App\Repository\QuestProgressRepository;
use App\Repository\SchoolClassRepository;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Clock\ClockInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

/**
 * Teacher view: choose own groups as game classes, unlock places, see progress.
 *
 * Access rule: a teacher sees and changes only groups that the login provider listed for
 * this teacher at the last login. Children never see other children.
 */
#[Route('/api/teacher')]
final class TeacherApiController extends AbstractController
{
    public function __construct(
        private readonly SchoolClassRepository $classes,
        private readonly PlayerRepository $players,
        private readonly QuestProgressRepository $progress,
        private readonly EntityManagerInterface $em,
        private readonly ClockInterface $clock,
    ) {
    }

    #[Route('/classes', name: 'api_teacher_classes', methods: ['GET'])]
    #[IsGranted('PUBLIC_ACCESS')]
    public function list(): JsonResponse
    {
        $teacher = $this->teacher();
        if ($teacher instanceof JsonResponse) {
            return $teacher;
        }

        $existing = [];
        foreach ($this->classes->findByGroupKeys(array_column($teacher->getGroupList(), 'key')) as $class) {
            $existing[$class->getGroupKey()] = $class;
        }

        $groups = [];
        foreach ($teacher->getGroupList() as $group) {
            $class = $existing[$group['key']] ?? null;
            $groups[] = [
                'key' => $group['key'],
                'name' => $group['name'],
                'active' => null !== $class,
                'unlocked' => $class?->getUnlockedPlaces() ?? [],
                'children' => \count($this->players->findChildrenInGroup($group['key'])),
            ];
        }

        return self::noStore(new JsonResponse(['groups' => $groups]));
    }

    #[Route('/classes/{groupKey}', name: 'api_teacher_class', methods: ['GET'], requirements: ['groupKey' => '[^/]{1,100}'])]
    #[IsGranted('PUBLIC_ACCESS')]
    public function show(string $groupKey): JsonResponse
    {
        $teacher = $this->teacher();
        if ($teacher instanceof JsonResponse) {
            return $teacher;
        }
        $group = self::ownGroup($teacher, $groupKey);
        if (null === $group) {
            return self::error('Diese Gruppe gehört nicht zu Ihnen.', Response::HTTP_FORBIDDEN);
        }

        $children = $this->players->findChildrenInGroup($groupKey);
        $byPlayer = [];
        foreach ($this->progress->findByPlayers($children) as $entry) {
            $byPlayer[$entry->getPlayer()->getId()][$entry->getQuestId()] = $entry->getStars();
        }

        $class = $this->classes->findOneByGroupKey($groupKey);

        return self::noStore(new JsonResponse([
            'key' => $groupKey,
            'name' => $group['name'],
            'active' => null !== $class,
            'unlocked' => $class?->getUnlockedPlaces() ?? [],
            // No database ids leave the server: the view only needs names and stars.
            'children' => array_map(static fn (Player $p): array => [
                'name' => $p->getDisplayName(),
                'progress' => (object) ($byPlayer[$p->getId()] ?? []),
            ], $children),
        ]));
    }

    #[Route('/classes/{groupKey}', name: 'api_teacher_class_save', methods: ['PUT'], requirements: ['groupKey' => '[^/]{1,100}'])]
    #[IsGranted('PUBLIC_ACCESS')]
    public function save(string $groupKey, Request $request): JsonResponse
    {
        $teacher = $this->teacher();
        if ($teacher instanceof JsonResponse) {
            return $teacher;
        }
        if (ApiController::WRITE_HEADER_VALUE !== $request->headers->get(ApiController::WRITE_HEADER)) {
            return self::error('Anfrage nicht erlaubt.', Response::HTTP_FORBIDDEN);
        }
        $group = self::ownGroup($teacher, $groupKey);
        if (null === $group) {
            return self::error('Diese Gruppe gehört nicht zu Ihnen.', Response::HTTP_FORBIDDEN);
        }

        try {
            $body = json_decode($request->getContent(), true, 4, \JSON_THROW_ON_ERROR);
        } catch (\JsonException) {
            return self::error('Ungültige Daten.', Response::HTTP_BAD_REQUEST);
        }
        $unlocked = \is_array($body) ? ($body['unlocked'] ?? null) : null;
        if (!\is_array($unlocked) || !array_is_list($unlocked)) {
            return self::error('„unlocked“ muss eine Liste von Orten sein.', Response::HTTP_UNPROCESSABLE_ENTITY);
        }
        foreach ($unlocked as $place) {
            if (!\is_string($place) || !\in_array($place, SchoolClass::PLACE_IDS, true)) {
                return self::error('Unbekannter Ort.', Response::HTTP_UNPROCESSABLE_ENTITY);
            }
        }
        /** @var list<string> $unlocked */
        $now = $this->clock->now();
        $class = $this->classes->findOneByGroupKey($groupKey);
        if (null === $class) {
            $class = new SchoolClass($groupKey, $group['name'], SchoolClass::normalizePlaces($unlocked), $now);
            $this->em->persist($class);
        } else {
            $class->unlock($unlocked, $group['name'], $now);
        }
        $this->em->flush();

        return self::noStore(new JsonResponse(['key' => $groupKey, 'active' => true, 'unlocked' => $class->getUnlockedPlaces()]));
    }

    private function teacher(): Player|JsonResponse
    {
        $player = $this->getUser();
        if (!$player instanceof Player) {
            return self::error('Nicht angemeldet.', Response::HTTP_UNAUTHORIZED);
        }
        if (!$player->isTeacher()) {
            return self::error('Nur für Lehrkräfte.', Response::HTTP_FORBIDDEN);
        }

        return $player;
    }

    /**
     * @return array{key: string, name: string}|null
     */
    private static function ownGroup(Player $teacher, string $groupKey): ?array
    {
        foreach ($teacher->getGroupList() as $group) {
            if ($group['key'] === $groupKey) {
                return $group;
            }
        }

        return null;
    }

    private static function error(string $message, int $status): JsonResponse
    {
        return self::noStore(new JsonResponse(['error' => $message], $status));
    }

    private static function noStore(JsonResponse $response): JsonResponse
    {
        $response->headers->set('Cache-Control', 'no-store, private');

        return $response;
    }
}
