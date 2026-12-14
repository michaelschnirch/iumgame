<?php

declare(strict_types=1);

namespace App\Controller;

use Symfony\Component\HttpFoundation\Response;

/**
 * A minimal page in the look of the game for messages outside the game (login errors).
 * No template engine needed: the game itself is static HTML in public/spiel.
 */
final class GamePage
{
    public static function message(string $text, int $status): Response
    {
        $text = htmlspecialchars($text, \ENT_QUOTES | \ENT_HTML5, 'UTF-8');
        $html = <<<HTML
            <!DOCTYPE html>
            <html lang="de">
            <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <title>Bitania</title>
            <style>
            body{margin:0;font-family:system-ui,sans-serif;background:#F4F7FB;color:#1b2a3a;display:grid;place-items:center;min-height:100vh}
            main{background:#fff;border-radius:16px;padding:2rem;max-width:30rem;box-shadow:0 4px 16px rgba(31,78,121,.15);text-align:center}
            h1{color:#1F4E79;margin-top:0}
            a{display:inline-block;margin-top:1rem;background:#1F4E79;color:#fff;padding:.7rem 1.2rem;border-radius:10px;text-decoration:none}
            </style>
            </head>
            <body><main><h1>Bitania</h1><p>{$text}</p><a href="/spiel/">Zurück zum Spiel</a></main></body>
            </html>
            HTML;

        return new Response($html, $status, ['Content-Type' => 'text/html; charset=UTF-8']);
    }
}
