<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class BillingDocumentMail extends Mailable
{
    use Queueable;
    use SerializesModels;

    /**
     * @param  array<string, mixed>  $details
     */
    public function __construct(
        public string $kind,
        public array $details,
        public string $bodyText,
    ) {}

    public function envelope(): Envelope
    {
        $number = (string) ($this->details['number'] ?? '');

        return new Envelope(
            subject: ucfirst($this->kind).' '.$number.' from ICOLINK Technologies',
        );
    }

    public function content(): Content
    {
        return new Content(text: 'mail.billing-document');
    }
}
