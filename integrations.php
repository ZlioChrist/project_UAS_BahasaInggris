<?php
declare(strict_types=1);

function twilio_verify_configured(): bool
{
    return app_config('KK_TWILIO_ACCOUNT_SID') !== '' &&
        app_config('KK_TWILIO_AUTH_TOKEN') !== '' &&
        app_config('KK_TWILIO_VERIFY_SERVICE_SID') !== '';
}

function twilio_verify_request(string $resource, array $fields): array
{
    if (!function_exists('curl_init')) {
        throw new RuntimeException('Ekstensi PHP cURL diperlukan untuk layanan OTP.');
    }
    if (!twilio_verify_configured()) {
        throw new RuntimeException('Layanan OTP belum dikonfigurasi.');
    }
    $accountSid = app_config('KK_TWILIO_ACCOUNT_SID');
    $serviceSid = app_config('KK_TWILIO_VERIFY_SERVICE_SID');
    $url = 'https://verify.twilio.com/v2/Services/' . rawurlencode($serviceSid) . '/' . $resource;
    $curl = curl_init($url);
    curl_setopt_array($curl, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 15,
        CURLOPT_USERPWD => $accountSid . ':' . app_config('KK_TWILIO_AUTH_TOKEN'),
        CURLOPT_HTTPAUTH => CURLAUTH_BASIC,
        CURLOPT_HTTPHEADER => ['Accept: application/json', 'Content-Type: application/x-www-form-urlencoded'],
        CURLOPT_POSTFIELDS => http_build_query($fields),
    ]);
    $raw = curl_exec($curl);
    $status = (int)curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
    $curlError = curl_error($curl);
    curl_close($curl);
    if (!is_string($raw) || $status < 200 || $status >= 300) {
        error_log('Twilio Verify request failed: HTTP ' . $status . ' ' . $curlError . ' ' . substr((string)$raw, 0, 300));
        throw new RuntimeException('Kode OTP belum dapat dikirim atau diverifikasi. Coba lagi nanti.');
    }
    $result = json_decode($raw, true);
    if (!is_array($result)) {
        throw new RuntimeException('Respons layanan OTP tidak dapat dibaca.');
    }
    return $result;
}

function push_public_key(): string
{
    return app_config('KK_WEBPUSH_PUBLIC_KEY');
}

function web_push_configured(): bool
{
    return push_public_key() !== '' && app_config('KK_WEBPUSH_PRIVATE_KEY') !== '' &&
        app_config('KK_WEBPUSH_SUBJECT') !== '' &&
        class_exists(\Minishlink\WebPush\WebPush::class);
}

function send_customer_push(PDO $pdo, int $customerId, array $payload): void
{
    if (!web_push_configured()) {
        return;
    }
    $statement = $pdo->prepare(
        'SELECT id, endpoint, p256dh, auth_secret FROM push_subscriptions WHERE customer_id = :customer_id'
    );
    $statement->execute(['customer_id' => $customerId]);
    $delete = $pdo->prepare('DELETE FROM push_subscriptions WHERE id = :id');
    foreach ($statement->fetchAll() as $row) {
        try {
            $webPush = new \Minishlink\WebPush\WebPush([
                'VAPID' => [
                    'subject' => app_config('KK_WEBPUSH_SUBJECT'),
                    'publicKey' => push_public_key(),
                    'privateKey' => app_config('KK_WEBPUSH_PRIVATE_KEY'),
                ],
            ]);
            $subscription = \Minishlink\WebPush\Subscription::create([
                'endpoint' => $row['endpoint'],
                'publicKey' => $row['p256dh'],
                'authToken' => $row['auth_secret'],
            ]);
            $report = $webPush->sendOneNotification(
                $subscription,
                json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR)
            );
            if (!$report->isSuccess()) {
                if (in_array($report->getResponse()?->getStatusCode(), [404, 410], true)) {
                    $delete->execute(['id' => $row['id']]);
                    continue;
                }
                error_log('Web Push delivery failed: ' . $report->getReason());
            }
        } catch (Throwable $error) {
            error_log('Web Push delivery failed: ' . $error->getMessage());
        }
    }
}

function record_customer_order_event(
    PDO $pdo,
    int $customerId,
    int $orderId,
    string $eventKey,
    string $title,
    string $message
): bool {
    $statement = $pdo->prepare(
        'INSERT IGNORE INTO customer_notifications (customer_id, order_id, event_key, title, message)
         VALUES (:customer_id, :order_id, :event_key, :title, :message)'
    );
    $statement->execute([
        'customer_id' => $customerId,
        'order_id' => $orderId,
        'event_key' => $eventKey,
        'title' => $title,
        'message' => $message,
    ]);
    return $statement->rowCount() === 1;
}
