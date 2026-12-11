<?php

declare(strict_types=1);

namespace App\Controller;

use App\Identity\ClaimsMapperInterface;
use Drenso\OidcBundle\Exception\OidcException;
use Drenso\OidcBundle\OidcClientInterface;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Core\Exception\CustomUserMessageAuthenticationException;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\Security\Http\Authentication\AuthenticationUtils;

final class LoginController extends AbstractController
{
    public const string MESSAGE_UNAVAILABLE = 'Die Anmeldung ist gerade nicht möglich. Bitte versuche es später noch einmal.';
    public const string MESSAGE_DENIED = 'Die Anmeldung wurde nicht zugelassen. Bitte frag deine Lehrkraft.';
    public const string MESSAGE_FAILED = 'Die Anmeldung hat nicht geklappt. Bitte versuche es noch einmal.';

    /**
     * Starts the login: redirect to the login provider (authorization code flow with PKCE, state and nonce).
     */
    #[Route('/login', name: 'app_login', methods: ['GET'])]
    #[IsGranted('PUBLIC_ACCESS')]
    public function login(OidcClientInterface $oidcClient, ClaimsMapperInterface $claimsMapper, LoggerInterface $logger): Response
    {
        if ($this->isGranted('IS_AUTHENTICATED_FULLY')) {
            return $this->redirectToRoute('app_game');
        }

        try {
            return $oidcClient->generateAuthorizationRedirect(scopes: $claimsMapper->scopes());
        } catch (OidcException $exception) {
            $logger->error('OIDC login could not be started: {reason}', ['reason' => $exception->getMessage()]);

            return GamePage::message(self::MESSAGE_UNAVAILABLE, Response::HTTP_SERVICE_UNAVAILABLE);
        }
    }

    /**
     * Redirect URI registered at the provider. A successful callback (code and state) is handled by the
     * OIDC authenticator before this action runs; this action only handles callbacks without a code.
     */
    #[Route('/login/check', name: 'app_login_check', methods: ['GET'])]
    #[IsGranted('PUBLIC_ACCESS')]
    public function check(Request $request): Response
    {
        if ($request->query->has('error')) {
            return GamePage::message(self::MESSAGE_DENIED, Response::HTTP_FORBIDDEN);
        }

        return $this->redirectToRoute('app_game');
    }

    /**
     * Shown after a failed login. Only messages written for children are shown, never technical details.
     */
    #[Route('/login/fehler', name: 'app_login_failed', methods: ['GET'])]
    #[IsGranted('PUBLIC_ACCESS')]
    public function failed(AuthenticationUtils $authenticationUtils): Response
    {
        $error = $authenticationUtils->getLastAuthenticationError();
        $message = $error instanceof CustomUserMessageAuthenticationException ? $error->getMessageKey() : self::MESSAGE_FAILED;

        return GamePage::message($message, Response::HTTP_UNAUTHORIZED);
    }
}
