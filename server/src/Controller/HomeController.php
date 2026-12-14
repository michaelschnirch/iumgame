<?php

declare(strict_types=1);

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

final class HomeController extends AbstractController
{
    #[Route('/', name: 'app_home', methods: ['GET'])]
    #[IsGranted('PUBLIC_ACCESS')]
    public function home(): Response
    {
        return $this->redirectToRoute('app_game');
    }

    /**
     * The game is static (public/spiel links to ../../game). The web server normally serves
     * public/spiel/index.html directly; this route only answers if the request reaches PHP.
     */
    #[Route('/spiel/', name: 'app_game', methods: ['GET'])]
    #[IsGranted('PUBLIC_ACCESS')]
    public function game(): Response
    {
        $index = \dirname(__DIR__, 2).'/public/spiel/index.html';
        if (!is_file($index)) {
            return GamePage::message('Das Spiel wurde nicht gefunden.', Response::HTTP_NOT_FOUND);
        }

        return new BinaryFileResponse($index, headers: ['Content-Type' => 'text/html; charset=UTF-8']);
    }
}
