-- Idempotent migration: safe to run against a schema that may already be
-- partially applied (this DB has drifted from migration history in the
-- past — some changes were applied via `prisma db push`). Never rewrite
-- this to use `prisma migrate dev`/`reset`.
--
-- Reservas do cliente (página pública / chat) pendentes de confirmação:
-- só ADICIONA duas colunas, ambas com default seguro. Agendamentos e
-- configurações existentes continuam iguais.

ALTER TABLE "Appointment" ADD COLUMN IF NOT EXISTS "awaitingConfirmationNotice" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "WhatsAppConfig" ADD COLUMN IF NOT EXISTS "pendingMessage" TEXT;
