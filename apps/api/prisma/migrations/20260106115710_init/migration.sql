-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'USER',
    "shelterId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "User_shelterId_fkey" FOREIGN KEY ("shelterId") REFERENCES "Shelter" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Shelter" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "phone" TEXT,
    "email" TEXT NOT NULL,
    "website" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Animal" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "species" TEXT NOT NULL,
    "breed" TEXT,
    "age" INTEGER,
    "description" TEXT,
    "imageUrl" TEXT,
    "status" TEXT NOT NULL DEFAULT 'AVAILABLE',
    "traits" TEXT,
    "minLevel" INTEGER DEFAULT 0,
    "requiredSkills" TEXT,
    "shelterId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Animal_shelterId_fkey" FOREIGN KEY ("shelterId") REFERENCES "Shelter" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Volunteer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "shelterId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "grade" INTEGER DEFAULT 0,
    "skills" TEXT,
    "availability" TEXT,
    "emergencyContact" TEXT,
    "notes" TEXT,
    "verifiedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Volunteer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Volunteer_shelterId_fkey" FOREIGN KEY ("shelterId") REFERENCES "Shelter" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Offer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shelterId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "requirements" TEXT,
    "isPaid" BOOLEAN NOT NULL DEFAULT false,
    "hourlyRate" REAL,
    "estimatedMinutes" INTEGER,
    "maxVolunteers" INTEGER,
    "xpMultiplier" REAL NOT NULL DEFAULT 1.0,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Offer_shelterId_fkey" FOREIGN KEY ("shelterId") REFERENCES "Shelter" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Errand" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "volunteerId" TEXT,
    "shelterId" TEXT NOT NULL,
    "offerId" TEXT NOT NULL,
    "animalId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'SCHEDULED',
    "isPaid" BOOLEAN NOT NULL DEFAULT false,
    "hourlyRate" REAL,
    "recurrenceType" TEXT NOT NULL DEFAULT 'ONCE',
    "scheduledDate" DATETIME NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "recurrenceEndDate" DATETIME,
    "notes" TEXT,
    "completedAt" DATETIME,
    "cancelledAt" DATETIME,
    "cancellationReason" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Errand_volunteerId_fkey" FOREIGN KEY ("volunteerId") REFERENCES "Volunteer" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Errand_shelterId_fkey" FOREIGN KEY ("shelterId") REFERENCES "Shelter" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Errand_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "Offer" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Errand_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ActivityHistory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "volunteerId" TEXT NOT NULL,
    "shelterId" TEXT NOT NULL,
    "animalId" TEXT,
    "errandId" TEXT,
    "activityType" TEXT NOT NULL,
    "durationMinutes" INTEGER NOT NULL,
    "notes" TEXT,
    "performedAt" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "rating" INTEGER,
    "feedback" TEXT,
    "ratedAt" DATETIME,
    CONSTRAINT "ActivityHistory_volunteerId_fkey" FOREIGN KEY ("volunteerId") REFERENCES "Volunteer" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ActivityHistory_shelterId_fkey" FOREIGN KEY ("shelterId") REFERENCES "Shelter" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ActivityHistory_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ActivityHistory_errandId_fkey" FOREIGN KEY ("errandId") REFERENCES "Errand" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "VolunteerRequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "volunteerId" TEXT NOT NULL,
    "shelterId" TEXT NOT NULL,
    "animalId" TEXT,
    "activityType" TEXT NOT NULL,
    "message" TEXT,
    "proposedDate" DATETIME NOT NULL,
    "proposedTime" TEXT NOT NULL,
    "estimatedMinutes" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "rejectionReason" TEXT,
    "reviewedAt" DATETIME,
    "reviewedBy" TEXT,
    "errandId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "VolunteerRequest_volunteerId_fkey" FOREIGN KEY ("volunteerId") REFERENCES "Volunteer" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "VolunteerRequest_shelterId_fkey" FOREIGN KEY ("shelterId") REFERENCES "Shelter" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "VolunteerRequest_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "VolunteerRequest_errandId_fkey" FOREIGN KEY ("errandId") REFERENCES "Errand" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SkillAttestation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "volunteerId" TEXT NOT NULL,
    "skill" TEXT NOT NULL,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedByShelterId" TEXT,
    "verifiedAt" DATETIME,
    "autoVerified" BOOLEAN NOT NULL DEFAULT false,
    "activityCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SkillAttestation_volunteerId_fkey" FOREIGN KEY ("volunteerId") REFERENCES "Volunteer" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "SkillAttestation_verifiedByShelterId_fkey" FOREIGN KEY ("verifiedByShelterId") REFERENCES "Shelter" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_email_idx" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE INDEX "Shelter_city_idx" ON "Shelter"("city");

-- CreateIndex
CREATE INDEX "Shelter_country_idx" ON "Shelter"("country");

-- CreateIndex
CREATE INDEX "Animal_shelterId_idx" ON "Animal"("shelterId");

-- CreateIndex
CREATE INDEX "Animal_species_idx" ON "Animal"("species");

-- CreateIndex
CREATE INDEX "Animal_status_idx" ON "Animal"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Volunteer_userId_key" ON "Volunteer"("userId");

-- CreateIndex
CREATE INDEX "Volunteer_shelterId_idx" ON "Volunteer"("shelterId");

-- CreateIndex
CREATE INDEX "Volunteer_status_idx" ON "Volunteer"("status");

-- CreateIndex
CREATE INDEX "Offer_shelterId_idx" ON "Offer"("shelterId");

-- CreateIndex
CREATE INDEX "Offer_type_idx" ON "Offer"("type");

-- CreateIndex
CREATE INDEX "Offer_status_idx" ON "Offer"("status");

-- CreateIndex
CREATE INDEX "Errand_volunteerId_idx" ON "Errand"("volunteerId");

-- CreateIndex
CREATE INDEX "Errand_shelterId_idx" ON "Errand"("shelterId");

-- CreateIndex
CREATE INDEX "Errand_offerId_idx" ON "Errand"("offerId");

-- CreateIndex
CREATE INDEX "Errand_animalId_idx" ON "Errand"("animalId");

-- CreateIndex
CREATE INDEX "Errand_status_idx" ON "Errand"("status");

-- CreateIndex
CREATE INDEX "Errand_scheduledDate_idx" ON "Errand"("scheduledDate");

-- CreateIndex
CREATE INDEX "ActivityHistory_volunteerId_idx" ON "ActivityHistory"("volunteerId");

-- CreateIndex
CREATE INDEX "ActivityHistory_shelterId_idx" ON "ActivityHistory"("shelterId");

-- CreateIndex
CREATE INDEX "ActivityHistory_animalId_idx" ON "ActivityHistory"("animalId");

-- CreateIndex
CREATE INDEX "ActivityHistory_errandId_idx" ON "ActivityHistory"("errandId");

-- CreateIndex
CREATE INDEX "ActivityHistory_activityType_idx" ON "ActivityHistory"("activityType");

-- CreateIndex
CREATE INDEX "ActivityHistory_performedAt_idx" ON "ActivityHistory"("performedAt");

-- CreateIndex
CREATE UNIQUE INDEX "VolunteerRequest_errandId_key" ON "VolunteerRequest"("errandId");

-- CreateIndex
CREATE INDEX "VolunteerRequest_volunteerId_idx" ON "VolunteerRequest"("volunteerId");

-- CreateIndex
CREATE INDEX "VolunteerRequest_shelterId_idx" ON "VolunteerRequest"("shelterId");

-- CreateIndex
CREATE INDEX "VolunteerRequest_animalId_idx" ON "VolunteerRequest"("animalId");

-- CreateIndex
CREATE INDEX "VolunteerRequest_status_idx" ON "VolunteerRequest"("status");

-- CreateIndex
CREATE INDEX "VolunteerRequest_proposedDate_idx" ON "VolunteerRequest"("proposedDate");

-- CreateIndex
CREATE INDEX "SkillAttestation_volunteerId_idx" ON "SkillAttestation"("volunteerId");

-- CreateIndex
CREATE INDEX "SkillAttestation_skill_idx" ON "SkillAttestation"("skill");

-- CreateIndex
CREATE INDEX "SkillAttestation_verified_idx" ON "SkillAttestation"("verified");

-- CreateIndex
CREATE UNIQUE INDEX "SkillAttestation_volunteerId_skill_key" ON "SkillAttestation"("volunteerId", "skill");
