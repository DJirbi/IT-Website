<?php
declare(strict_types=1);

$acceptHeader = $_SERVER['HTTP_ACCEPT'] ?? '';
$wantsJson = stripos($acceptHeader, 'application/json') !== false;

function respond(bool $ok, int $statusCode, string $message, bool $wantsJson): void
{
    http_response_code($statusCode);
    if ($wantsJson) {
        header('Content-Type: application/json; charset=UTF-8');
        echo json_encode([
            'ok' => $ok,
            'message' => $message,
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    header('Content-Type: text/html; charset=UTF-8');
    $safeMsg = htmlspecialchars($message, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $title = $ok ? 'Anfrage gesendet' : 'Hinweis zur Anfrage';
    echo '<!DOCTYPE html><html lang="de"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">';
    echo '<title>' . $title . ' | David Jirbi</title>';
    echo '<link rel="stylesheet" href="assets/css/styles.css"></head><body>';
    echo '<main class="section"><div class="container" style="max-width:680px;">';
    echo '<div class="funnel-wrapper"><h1>' . $title . '</h1>';
    echo '<p class="lead-text">' . $safeMsg . '</p>';
    echo '<a href="index.html" class="btn btn-primary">Zurück zur Startseite</a>';
    echo '</div></div></main></body></html>';
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    respond(false, 405, 'Ungültige Anfragemethode.', $wantsJson);
}

// Honeypot check
$honeypot = trim((string)($_POST['website_url'] ?? ''));
if ($honeypot !== '') {
    respond(true, 200, 'Vielen Dank für Ihre Anfrage.', $wantsJson);
}

// Clean & validate fields
$cleanHeaderText = static function (string $val): string {
    return trim(preg_replace('/[\r\n]+/', ' ', $val) ?? '');
};

$name = $cleanHeaderText((string)($_POST['name'] ?? ''));
$emailRaw = $cleanHeaderText((string)($_POST['email'] ?? ''));
$email = filter_var($emailRaw, FILTER_VALIDATE_EMAIL);

if (mb_strlen($name) < 2) {
    respond(false, 422, 'Bitte geben Sie einen gültigen Namen ein.', $wantsJson);
}

if ($email === false) {
    respond(false, 422, 'Bitte geben Sie eine gültige E-Mail-Adresse ein.', $wantsJson);
}

$phone = $cleanHeaderText((string)($_POST['phone'] ?? 'Nicht angegeben'));
$product = $cleanHeaderText((string)($_POST['product'] ?? 'Allgemeine Anfrage'));
$scope = $cleanHeaderText((string)($_POST['scope'] ?? ''));
$timeline = $cleanHeaderText((string)($_POST['timeline'] ?? ''));
$budget = $cleanHeaderText((string)($_POST['budget'] ?? ''));
$currentSite = $cleanHeaderText((string)($_POST['current_site'] ?? ''));
$message = trim((string)($_POST['message'] ?? ''));
$structuredSummary = trim((string)($_POST['structured_summary'] ?? ''));

$to = '1daoud28@gmail.com';
$subjectText = 'Neue Projektanfrage: ' . $product . ' (' . $name . ')';
$encodedSubject = '=?UTF-8?B?' . base64_encode($subjectText) . '?=';

$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'From: Website Lead <' . $to . '>',
    'Reply-To: ' . $email,
    'X-Mailer: PHP/' . phpversion(),
];

if ($structuredSummary !== '') {
    $emailBody = $structuredSummary;
    if ($currentSite !== '') {
        $emailBody .= "\nAktuelle Website: " . $currentSite;
    }
} else {
    $lines = [
        'Neue Projektanfrage über david-jirbi Website',
        '--------------------------------------------',
        'Produkt / Thema: ' . $product,
    ];
    if ($scope !== '') {
        $lines[] = 'Ausgangslage: ' . $scope;
    }
    if ($timeline !== '') {
        $lines[] = 'Zeitrahmen: ' . $timeline;
    }
    if ($budget !== '') {
        $lines[] = 'Budget-Orientierung: ' . $budget;
    }
    if ($currentSite !== '') {
        $lines[] = 'Aktuelle Website: ' . $currentSite;
    }
    $lines[] = '';
    $lines[] = 'Kontaktdaten:';
    $lines[] = 'Name: ' . $name;
    $lines[] = 'E-Mail: ' . $email;
    $lines[] = 'Telefon: ' . ($phone !== '' ? $phone : 'Nicht angegeben');
    $lines[] = '';
    $lines[] = 'Nachricht:';
    $lines[] = $message !== '' ? $message : 'Keine weiteren Angaben.';

    $emailBody = implode("\n", $lines);
}

$sent = @mail($to, $encodedSubject, $emailBody, implode("\r\n", $headers));

if ($sent) {
    respond(true, 200, 'Vielen Dank! Ihre Projektanfrage wurde erfolgreich übermittelt.', $wantsJson);
}

respond(false, 500, 'Der Mailserver konnte die Nachricht gerade nicht direkt versenden. Bitte nutzen Sie den direkten E-Mail- oder WhatsApp-Button.', $wantsJson);
