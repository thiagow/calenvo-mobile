-- Aditiva: senha temporária definida pelo admin obriga a troca no próximo login.
ALTER TABLE "User" ADD COLUMN "mustChangePassword" BOOLEAN NOT NULL DEFAULT false;
