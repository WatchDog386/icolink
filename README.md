# Kenyan Pay Gateway

do not connect anything to supabse, just do te designe , create the files and desigen the infrastrcuture and givem eteh ui desigen , create teh backend and forntend with all the codes and structure of what i want and specify i odnt need functionality right now, no cloud conect just ui, fonder structure and all teh featiures i will export adn connect the right api and datbase -BUILD A PRODUCTION-READY PAYMENT GATEWAY V1

You are a senior fintech software architect, Laravel engineer, React engineer, database architect, DevOps engineer, and application security engineer.

Your task is to design and build a Version 1 payment gateway platform for Kenya.

The platform will allow merchants/businesses to accept payments through supported payment providers using one unified API and merchant dashboard.

The system must be designed as a serious fintech application with security, transaction integrity, auditability, reconciliation, idempotency, webhooks, role-based access control, and scalability from the beginning.

1. CRITICAL ARCHITECTURE REQUIREMENT

DO NOT use Supabase as the backend.

DO NOT connect the React frontend directly to Supabase.

DO NOT use Supabase Auth.

DO NOT use Supabase database.

DO NOT put payment-provider credentials in the frontend.

The architecture MUST be:

React Frontend
      |
      | HTTPS / REST API
      v
Laravel Backend/API
      |
      +------------------+
      |                  |
      v                  v
PostgreSQL             Redis
Database               Queue/Cache
      |
      v
Payment/Financial Data

Laravel Backend
      |
      +------ Safaricom Daraja / M-Pesa
      |
      +------ Airtel Money Provider
      |
      +------ Licensed Card Payment Provider


The frontend communicates ONLY with the Laravel API.

Laravel communicates with PostgreSQL, Redis, payment providers, email/SMS services, and other external services.

The browser must NEVER have access to:

database credentials

payment provider secret keys

Laravel APP_KEY

API provider secrets

encryption keys

private API keys

webhook secrets

2. TECHNOLOGY STACK

Use the following stack unless there is a strong technical reason to change something.

Frontend

Use:

React

TypeScript

Vite

Tailwind CSS

shadcn/ui

React Router

TanStack Query

React Hook Form

Zod

Axios

Frontend responsibilities:

UI

merchant dashboard

admin dashboard

authentication screens

transaction views

payment links

reports

settings

developer portal

checkout interface

The frontend must NOT contain business-critical payment logic.

3. BACKEND

Use:

PHP 8.4+

Laravel 12+

Laravel Sanctum for SPA/API authentication

Laravel Queues

Laravel Scheduler

Laravel Notifications

Laravel Events/Listeners

Laravel Policies

Laravel Form Requests

Laravel API Resources

Laravel HTTP Client

PHPUnit/Pest for testing

Use Laravel as the central application/business layer.

The backend must contain:

authentication

authorization

merchant management

payment processing

payment-provider integrations

transaction management

ledger

balances

fees

refunds

payouts

settlements

reconciliation

webhooks

API keys

idempotency

audit logging

risk rules

notifications

reporting

admin functions

4. DATABASE

Use:

PostgreSQL

The PostgreSQL database belongs to the Laravel backend.

React must NEVER connect directly to PostgreSQL.

Use Laravel migrations and Eloquent ORM.

Use database transactions for all financial operations.

Financial records must be immutable wherever appropriate.

Never use floating-point numbers for money.

Represent monetary values using integer minor units.

For example:

KES 500.00


should internally be represented as:

50000


with currency:

KES


Use appropriate decimal/integer strategies consistently throughout the financial system.

5. CACHE AND QUEUES

Use:

Redis

Redis will handle:

queues

caching

rate limiting

temporary locks

idempotency support where appropriate

background jobs

Use Laravel Queue workers.

Payment operations that do not need to block the HTTP request should be processed asynchronously.

Examples:

webhook delivery

email notifications

SMS notifications

reconciliation

settlement processing

report generation

retry operations

6. DEVELOPMENT ENVIRONMENT

Support:

Windows 11
Linux
macOS
Docker


Provide a Docker development environment.

Create:

docker-compose.yml


with appropriate services for:

frontend
backend
postgres
redis


Do not require the developer to install PostgreSQL and Redis manually if Docker can provide them.

7. PROJECT STRUCTURE

Use a monorepo.

Create:

payment-gateway/
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── hooks/
│   │   ├── contexts/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── transactions/
│   │   │   ├── payments/
│   │   │   ├── payment-links/
│   │   │   ├── refunds/
│   │   │   ├── payouts/
│   │   │   ├── settlements/
│   │   │   ├── developers/
│   │   │   ├── reports/
│   │   │   └── settings/
│   │   ├── lib/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   └── main.tsx
│   │
│   ├── public/
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── .env.example
│
├── backend/
│   ├── app/
│   │   ├── Console/
│   │   ├── Events/
│   │   ├── Exceptions/
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   ├── Middleware/
│   │   │   ├── Requests/
│   │   │   └── Resources/
│   │   ├── Jobs/
│   │   ├── Listeners/
│   │   ├── Models/
│   │   ├── Notifications/
│   │   ├── Policies/
│   │   ├── Providers/
│   │   ├── Services/
│   │   │   ├── Payments/
│   │   │   ├── Providers/
│   │   │   ├── Ledger/
│   │   │   ├── Payouts/
│   │   │   ├── Refunds/
│   │   │   ├── Settlements/
│   │   │   ├── Reconciliation/
│   │   │   ├── Webhooks/
│   │   │   ├── Risk/
│   │   │   └── Notifications/
│   │   └── Support/
│   │
│   ├── bootstrap/
│   ├── config/
│   ├── database/
│   │   ├── factories/
│   │   ├── migrations/
│   │   └── seeders/
│   ├── routes/
│   │   ├── api.php
│   │   ├── web.php
│   │   └── console.php
│   ├── storage/
│   ├── tests/
│   │   ├── Feature/
│   │   ├── Unit/
│   │   └── Integration/
│   ├── artisan
│   ├── composer.json
│   └── .env.example
│
├── infrastructure/
│   ├── docker/
│   ├── nginx/
│   └── deployment/
│
├── docs/
│   ├── architecture/
│   ├── api/
│   ├── database/
│   ├── security/
│   └── deployment/
│
├── scripts/
│
├── .gitignore
├── docker-compose.yml
├── README.md
└── LICENSE


Keep frontend and backend clearly separated.

8. CORE USER TYPES

Create these roles:

SUPER_ADMIN
ADMIN
COMPLIANCE_ADMIN
SUPPORT_AGENT
MERCHANT_OWNER
MERCHANT_ADMIN
MERCHANT_STAFF


Use Laravel Policies and middleware for authorization.

Do not rely only on frontend role checks.

Backend authorization is mandatory.

9. AUTHENTICATION

Implement secure authentication.

Features:

registration

login

logout

email verification

password reset

session management

2FA-ready architecture

account lockout/rate limiting

secure password hashing

login audit logs

Use Laravel Sanctum.

The frontend should communicate with Laravel through secure HTTPS requests.

10. MERCHANT SYSTEM

A merchant should have:

Merchant
Business information
Business type
Contact information
KYC information
Settlement information
API keys
Webhook configuration
Payment configuration
Fee configuration
Users
Roles
Transactions
Balances
Payouts
Refunds
Reports


Merchant onboarding flow:

Register
   ↓
Verify email
   ↓
Create business
   ↓
Submit business/KYC information
   ↓
Admin/compliance review
   ↓
Merchant approved
   ↓
Generate API keys
   ↓
Use sandbox
   ↓
Production approval


11. API KEY SYSTEM

Create:

pk_test_xxxxxxxxx
sk_test_xxxxxxxxx

pk_live_xxxxxxxxx
sk_live_xxxxxxxxx


Never store secret API keys in plaintext.

Store hashed secrets where appropriate.

Display secret keys only when they are initially generated.

Allow:

create key

revoke key

rotate key

identify environment

track creation time

track last usage

12. PAYMENT API

Create a versioned API:

/api/v1/


Core endpoints:

POST   /api/v1/payments
GET    /api/v1/payments/{id}
GET    /api/v1/payments
POST   /api/v1/payments/{id}/verify
POST   /api/v1/payments/{id}/refund


Payment initialization example:

{
  "amount": 500000,
  "currency": "KES",
  "email": "customer@example.com",
  "reference": "ORDER-12345",
  "payment_method": "mpesa",
  "callback_url": "https://merchant.example.com/callback"
}


Return:

{
  "status": true,
  "message": "Payment initialized",
  "data": {
    "payment_id": "pay_xxxxx",
    "reference": "ORDER-12345",
    "status": "pending",
    "checkout_url": "https://pay.example.com/checkout/xxxxx"
  }
}


13. PAYMENT STATES

Use a clear state machine.

Possible states:

CREATED
PENDING
PROCESSING
SUCCESS
FAILED
CANCELLED
EXPIRED
REFUNDED
PARTIALLY_REFUNDED


Do not allow arbitrary status changes.

Define valid state transitions.

14. IDEMPOTENCY

This is mandatory.

Payment requests must support:

Idempotency-Key: unique-request-key


If the same request is submitted multiple times, the system must not create duplicate charges.

Example:

Request 1
   ↓
Payment created

Request 2 with same idempotency key
   ↓
Return existing payment


Implement database-backed idempotency where appropriate.

15. PAYMENT PROVIDER ARCHITECTURE

Create a provider abstraction.

Example:

interface PaymentProviderInterface
{
    public function initializePayment(array $data): PaymentProviderResponse;

    public function verifyPayment(string $reference): PaymentProviderResponse;

    public function refundPayment(string $reference, int $amount): PaymentProviderResponse;

    public function getTransactionStatus(string $reference): PaymentProviderResponse;
}


Create provider adapters:

MpesaProvider
AirtelMoneyProvider
CardProvider


The application must NOT put provider-specific logic throughout controllers.

Use:

PaymentService
      ↓
PaymentProviderFactory
      ↓
Specific provider adapter


16. M-PESA

Integrate Safaricom Daraja using backend-only credentials.

Implement the architecture for:

authentication/token acquisition

STK Push

callback handling

transaction verification

transaction status

reversal where supported

B2C/payout functionality where applicable

Never expose Daraja consumer secrets in React.

Store credentials in backend environment variables/secrets management.

Create sandbox configuration separately from production.

17. AIRTEL MONEY

Create an Airtel Money adapter following the same provider interface.

Keep it isolated from the rest of the payment engine.

Support:

payment initialization

payment verification

callbacks/webhooks

transaction status

refunds where supported

18. CARD PAYMENTS

For V1, use a licensed third-party card processor.

Do NOT store:

full card number
CVV
PIN


in your database.

Use hosted checkout/tokenization/provider-hosted card fields.

The backend should receive the provider's payment result/webhook.

Design the card provider adapter so the provider can be replaced later.

19. CHECKOUT

Create:

/pay/{payment_reference}


Customer checkout should display:

Merchant name
Amount
Currency
Order/reference

Choose payment method:

[ M-Pesa ]

[ Airtel Money ]

[ Card ]

[ Bank Transfer - future ]


The checkout should be mobile-friendly.

Never expose secret merchant API keys.

20. TRANSACTION DATABASE

Create a robust transaction model.

Example fields:

id
uuid
merchant_id
customer_id
reference
provider_reference
amount
currency
fee_amount
net_amount
payment_method
provider
status
metadata
failure_reason
paid_at
created_at
updated_at


Use indexes on:

merchant_id
reference
provider_reference
status
created_at


Use UUID/ULID identifiers where appropriate.

21. FINANCIAL LEDGER

This is one of the most important components.

Do NOT calculate merchant balances simply by:

SUM(transactions)


Create a proper double-entry-style ledger architecture.

Example:

ledger_accounts
ledger_entries


Example payment:

Customer payment
KES 5,000

Debit:
Gateway clearing account
KES 5,000

Credit:
Merchant payable account
KES 5,000


Then fees can be represented as separate ledger entries.

Ledger entries should be immutable.

Every financial transaction must be traceable.

22. MERCHANT BALANCE

Maintain:

available_balance
pending_balance
reserved_balance


Balance updates must happen inside database transactions.

Use row locking/appropriate concurrency control to prevent race conditions.

23. FEES

Create configurable fees.

Example:

merchant fee
provider fee
gateway fee


Do not hard-code fees throughout the application.

Create database-driven fee configuration.

Example:

fee_type
percentage
fixed_amount
currency
payment_method
merchant_id
active


24. REFUNDS

Support:

full refund
partial refund


Validate:

refund amount <= refundable amount


Every refund must create appropriate ledger records.

Refund requests must be idempotent.

25. PAYOUTS

Create merchant payout functionality.

Example:

Merchant requests:
KES 50,000

System:
Check balance
Check limits
Run risk checks
Create payout
Send to provider
Receive callback
Update status
Update ledger
Notify merchant


Payout states:

REQUESTED
PROCESSING
SUCCESS
FAILED
CANCELLED
REVERSED


26. SETTLEMENTS

Create settlement architecture.

A settlement represents money owed to a merchant and its eventual payout.

Track:

settlement_id
merchant_id
amount
fees
net_amount
currency
period
status
payout_id
created_at
settled_at


27. RECONCILIATION

Build a reconciliation service.

The system should be able to compare:

Internal transactions
        VS
Provider transactions


Detect:

missing transaction
amount mismatch
duplicate transaction
status mismatch
unexpected provider transaction


Create reconciliation records.

Example:

MATCHED
MISSING_INTERNAL
MISSING_PROVIDER
AMOUNT_MISMATCH
STATUS_MISMATCH
DUPLICATE


28. WEBHOOK SYSTEM

Create merchant webhooks.

Events:

payment.created
payment.pending
payment.success
payment.failed

refund.created
refund.success
refund.failed

payout.created
payout.success
payout.failed

settlement.created
settlement.completed


Webhooks must:

be signed

have timestamps

have unique event IDs

support retries

have delivery logs

prevent replay attacks where practical

use queues

have configurable endpoints

Example:

Merchant webhook endpoint
        ↓
POST https://merchant.com/webhooks/payment


29. WEBHOOK RETRIES

Implement exponential retry.

Example:

Attempt 1
Attempt 2
Attempt 3
Attempt 4
Attempt 5


Track:

attempt_count
last_attempt_at
next_attempt_at
response_code
response_body
status


30. AUDIT LOGGING

Log sensitive administrative and financial actions.

Examples:

merchant_created
merchant_approved
api_key_created
api_key_revoked
payment_created
payment_verified
refund_created
payout_requested
payout_approved
payout_failed
settings_changed
user_role_changed
login_success
login_failed


Audit logs must contain:

actor
action
resource
resource_id
IP address
user agent
metadata
timestamp


Do not log secrets.

31. ADMIN DASHBOARD

Create an admin application.

Dashboard:

Total merchants
Active merchants
Transactions today
Transaction volume
Successful payments
Failed payments
Pending payments
Total fees
Pending settlements
Pending KYC
Pending payouts


Admin pages:

Merchants
Users
KYC
Transactions
Payments
Refunds
Payouts
Settlements
Reconciliation
Fees
Payment Providers
Webhooks
Risk
Audit Logs
System Logs
Settings


32. MERCHANT DASHBOARD

Create:

Overview
Transactions
Payments
Customers
Payment Links
Refunds
Payouts
Settlements
Reports
API Keys
Webhooks
Developers
Settings
Team


Dashboard cards:

Available Balance
Pending Balance
Today's Revenue
Successful Payments
Failed Payments


Charts:

Transaction volume
Revenue
Payment methods
Success rate


33. PAYMENT LINKS

Allow merchants to create:

Payment link
Amount
Currency
Description
Reference
Expiry


Example:

https://pay.example.com/link/abc123


Customer opens the link and completes payment.

34. REPORTING

Allow merchants to export:

CSV
PDF


Reports:

Transactions
Revenue
Fees
Payouts
Refunds
Settlements


Large report generation should happen through background jobs.

35. NOTIFICATIONS

Implement notification architecture for:

Email
SMS
In-app notifications


Notifications:

Payment received
Payment failed
Refund completed
Payout completed
Payout failed
KYC approved
KYC rejected
Webhook failed
Security alert


Keep notification providers replaceable.

36. SECURITY

Implement:

HTTPS
CSRF protection where applicable
CORS configuration
rate limiting
input validation
authorization
secure password hashing
secure sessions
API authentication
API key hashing
secret management
webhook signatures
idempotency
audit logs
database transactions
concurrency protection
SQL injection protection
XSS protection
secure headers
request size limits
file upload validation


Never trust frontend validation.

Every important validation must happen on Laravel.

37. ENVIRONMENT VARIABLES

Create:

.env.example


Backend example:

APP_NAME=
APP_ENV=
APP_KEY=
APP_URL=

DB_CONNECTION=pgsql
DB_HOST=
DB_PORT=
DB_DATABASE=
DB_USERNAME=
DB_PASSWORD=

REDIS_HOST=
REDIS_PORT=
REDIS_PASSWORD=

CACHE_STORE=redis
QUEUE_CONNECTION=redis

SANCTUM_STATEFUL_DOMAINS=

MPESA_ENV=
MPESA_CONSUMER_KEY=
MPESA_CONSUMER_SECRET=
MPESA_SHORTCODE=
MPESA_PASSKEY=
MPESA_CALLBACK_URL=

AIRTEL_CLIENT_ID=
AIRTEL_CLIENT_SECRET=
AIRTEL_BASE_URL=

CARD_PROVIDER_KEY=
CARD_PROVIDER_SECRET=
CARD_PROVIDER_WEBHOOK_SECRET=

MAIL_MAILER=
MAIL_HOST=
MAIL_PORT=
MAIL_USERNAME=
MAIL_PASSWORD=

SMS_PROVIDER=
SMS_API_KEY=
SMS_API_SECRET=


Never commit .env.

38. FRONTEND ENVIRONMENT

Frontend may contain only public configuration.

Example:

VITE_API_URL=
VITE_APP_NAME=
VITE_ENVIRONMENT=


NEVER put:

MPESA_CONSUMER_SECRET
CARD_SECRET
DATABASE_PASSWORD
APP_KEY
PRIVATE_API_KEYS


in frontend environment variables.

39. API DOCUMENTATION

Use OpenAPI/Swagger.

Document:

Authentication
Payments
Transactions
Refunds
Payouts
Payment Links
Webhooks
API Keys
Errors
Idempotency
Sandbox


Provide examples in:

cURL
JavaScript
PHP
Python


40. ERROR FORMAT

Use consistent API responses.

Example:

{
  "status": false,
  "message": "Payment not found",
  "code": "PAYMENT_NOT_FOUND",
  "data": null,
  "request_id": "req_xxxxx"
}


Success:

{
  "status": true,
  "message": "Payment retrieved successfully",
  "data": {},
  "request_id": "req_xxxxx"
}


Every API request should have a traceable request ID.

41. LOGGING AND MONITORING

Implement structured logging.

Track:

request ID
user ID
merchant ID
payment ID
provider
duration
status
errors


Do not log:

passwords
API secrets
card data
tokens
private credentials


Prepare architecture for:

Sentry
OpenTelemetry
Prometheus/Grafana


These can initially be optional.

42. TESTING

Create comprehensive tests.

Unit tests:

fee calculations
ledger calculations
state transitions
payment services
idempotency
risk rules


Feature tests:

registration
login
merchant onboarding
payment creation
payment verification
refund
payout
webhook
API key authentication


Integration tests:

Laravel ↔ PostgreSQL
Laravel ↔ Redis
Laravel ↔ payment provider sandbox


Security tests:

unauthorized access
IDOR
role escalation
rate limiting
invalid webhook signatures
duplicate payments
duplicate refunds
duplicate payouts


43. SANDBOX

Build a complete sandbox mode.

Create:

pk_test_
sk_test_


Sandbox should never process real money.

Allow developers to simulate:

successful payment
failed payment
pending payment
expired payment
refund
payout
webhook


Provide test documentation.

44. DATABASE TABLES

At minimum create:

users
merchants
merchant_users
customers

api_keys
payment_links
checkout_sessions

payments
payment_attempts
payment_methods

payment_providers
provider_transactions

ledger_accounts
ledger_entries

balances

fees
refunds

payouts
settlements
settlement_items

webhooks
webhook_deliveries

kyc_profiles
kyc_documents

risk_events
risk_rules

notifications

audit_logs
idempotency_keys

reconciliation_runs
reconciliation_items


Use foreign keys and appropriate indexes.

45. DATABASE DESIGN PRINCIPLES

Use:

UUID/ULID
foreign keys
unique constraints
indexes
check constraints where appropriate
timestamps
soft deletes only where appropriate


Do not use soft deletes for immutable financial ledger records.

Financial records must remain auditable.

46. API VERSIONING

Start with:

/api/v1


Never expose an unversioned public payment API.

Design the code so:

v1
v2


can coexist later.

47. FRONTEND DESIGN

Create a professional fintech dashboard.

Style:

clean
modern
professional
responsive
mobile-first
minimal


Use:

Tailwind
shadcn/ui


Create:

sidebar navigation

top navigation

dashboard cards

charts

tables

filters

modals

confirmation dialogs

toast notifications

loading states

empty states

error states

skeleton loaders

Do not make it look like a generic template.

48. CUSTOMER CHECKOUT DESIGN

Checkout must be:

fast
simple
mobile friendly
accessible
secure


Example:

--------------------------------
        MERCHANT LOGO

        Pay KES 5,000

        Order #12345

--------------------------------

        Choose payment method

        [ M-PESA ]

        [ Airtel Money ]

        [ Card ]

--------------------------------

        Secure Payment
--------------------------------


49. API SECURITY

Public merchant APIs must have:

API authentication
rate limits
idempotency
request validation
merchant isolation
audit logging
request IDs


A merchant must NEVER be able to access another merchant's:

payments
customers
balances
payouts
API keys
webhooks
reports


Test for cross-tenant data access.

50. MULTI-TENANCY

The system is multi-tenant.

Each merchant is a tenant.

All merchant-owned resources must be scoped by:

merchant_id


Never rely on the frontend to provide the correct merchant ID.

Determine merchant ownership from authenticated API credentials/session.

51. DO NOT BUILD YET

Do NOT initially build:

cryptocurrency
international money transfer
BNPL
loans
virtual cards
physical cards
bank accounts
complex AI fraud engine
global payment routing


These are future versions.

Keep the architecture extensible for them.

52. V1 PAYMENT METHODS

V1 should focus on:

M-Pesa
Airtel Money
Cards through a licensed processor


Do not attempt to become the underlying card network.

Use licensed providers/processors.

53. REGULATORY DESIGN

The software must be designed so the business can operate through appropriate licensed payment providers.

Do not assume that building the software itself gives the company authorization to hold customer funds or operate as a payment service provider.

Clearly separate:

software platform
payment processing providers
merchant funds
settlement


Include documentation identifying areas that require Kenyan legal/regulatory review before production launch.

54. DEPLOYMENT

Production architecture should support:

React
   ↓
CDN / Vercel / Nginx

Laravel
   ↓
Application server

Redis
   ↓
Queue workers

PostgreSQL
   ↓
Managed database


Production should use:

HTTPS
managed PostgreSQL
managed Redis
automated backups
environment secrets
logging
monitoring
queue workers
scheduled jobs


55. CI/CD

Create GitHub Actions for:

frontend lint
frontend tests
frontend build

backend lint
backend tests
backend static analysis

database migration checks
security checks
deployment


Do not deploy if tests fail.

56. DOCUMENTATION

Create:

README.md
docs/architecture/system.md
docs/architecture/payments.md
docs/database/schema.md
docs/security/security.md
docs/api/authentication.md
docs/api/payments.md
docs/api/webhooks.md
docs/api/errors.md
docs/deployment/production.md
docs/development/local-setup.md


57. IMPLEMENTATION ORDER

Do NOT attempt to write the entire application blindly in one step.

Build in this order:

PHASE 1

Project setup:

monorepo
React
Laravel
PostgreSQL
Redis
Docker
Git
environment configuration


PHASE 2

Authentication:

users
login
registration
email verification
password reset
roles
permissions


PHASE 3

Merchant system:

merchant registration
merchant profile
merchant users
KYC
admin approval


PHASE 4

API infrastructure:

API versioning
API keys
rate limiting
request IDs
error handling
idempotency


PHASE 5

Payment engine:

payment model
payment state machine
payment service
provider interface
provider adapters


PHASE 6

M-Pesa:

Daraja integration
STK Push
callback
verification
sandbox testing


PHASE 7

Airtel:

Airtel integration
callbacks
verification


PHASE 8

Cards:

licensed card provider
checkout
verification
webhooks


PHASE 9

Ledger:

accounts
ledger entries
fees
balances
transactions


PHASE 10

Merchant dashboard:

dashboard
transactions
balances
payment links
refunds
reports
API keys
webhooks


PHASE 11

Payouts and settlements:

payouts
settlements
reconciliation


PHASE 12

Admin:

admin dashboard
KYC
merchants
transactions
payouts
refunds
reconciliation
audit logs


PHASE 13

Security:

rate limits
2FA architecture
security headers
audit logs
penetration-test preparation


PHASE 14

Testing and deployment:

unit tests
feature tests
integration tests
security tests
Docker production setup
CI/CD
documentation


58. DEVELOPMENT RULES

Follow these rules throughout the project:

Do not create fake implementations and claim they are production-ready.

Do not hard-code payment credentials.

Do not connect React directly to PostgreSQL.

Do not use Supabase.

Do not store card numbers or CVV.

Do not use floating point for money.

Do not allow duplicate payments.

Do not allow duplicate refunds.

Do not allow duplicate payouts.

Do not trust client-provided merchant IDs.

Do not expose secret keys to the frontend.

Do not bypass backend authorization.

Do not put payment-provider logic in React.

Do not put business logic inside controllers unnecessarily.

Use services for complex business logic.

Use jobs for asynchronous operations.

Use database transactions for financial operations.

Use database locking/concurrency controls where necessary.

Write tests for every financial operation.

Keep financial ledger records auditable.

59. CODE QUALITY

Use:

SOLID
DRY
KISS
clean architecture principles
dependency injection
service classes
interfaces
repositories only where useful
DTOs where useful
Form Requests
API Resources
Policies
Events
Jobs


Avoid unnecessary abstractions.

Prefer maintainable production code over clever code.

60. DELIVERABLE

At the end of development, provide:

Complete source code
Frontend
Backend
Database migrations
Seeders
Tests
Docker configuration
Environment examples
API documentation
Architecture documentation
Deployment documentation
Security documentation
Sandbox
Admin dashboard
Merchant dashboard
Payment checkout
Payment API
M-Pesa integration
Airtel integration
Card provider integration
Ledger
Balances
Refunds
Payout architecture
Settlements
Reconciliation
Webhooks
API keys
Audit logs


61. FIRST TASK

Before writing large amounts of code:

Analyze the entire specification.

Create the architecture.

Create the database ERD.

Create the database schema plan.

Create the API specification.

Create the complete folder structure.

Identify required Laravel packages.

Identify required React packages.

Identify infrastructure requirements.

Create a phased implementation plan.

Identify security risks.

Identify regulatory considerations.

Then begin implementation.

Do not skip architecture planning.

When implementing, keep the project runnable after every major phase.

After each phase:

run tests
fix errors
verify migrations
verify API
verify frontend
document changes


The final system must run locally with Docker and must have a clear path to production deployment.

The primary architecture remains:

              CUSTOMER
                  |
                  v
          REACT CHECKOUT
                  |
                  v
        ┌─────────────────┐
        │ LARAVEL API     │
        │ PAYMENT ENGINE  │
        └────────┬────────┘
                 |
       ┌─────────┼──────────┐
       |         |          |
       v         v          v
    M-PESA    AIRTEL      CARD
       |         |          |
       └─────────┼──────────┘
                 |
                 v
        ┌─────────────────┐
        │ POSTGRESQL      │
        │ FINANCIAL LEDGER│
        └─────────────────┘
                 |
                 v
              REDIS
          QUEUES/CACHE


Build this as a real Version 1 payment gateway foundation, not a demo landing page or mock payment application.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/923b4fd9-4dd8-4502-a989-49455f1dab6f).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
