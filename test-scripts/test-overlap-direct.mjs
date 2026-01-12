// Direct database test for overlap validation
import { PrismaClient } from '../apps/api/src/generated/prisma/index.js';

const prisma = new PrismaClient();

async function testOverlapValidation() {
  console.log('🧪 Testing Volunteer Overlap Validation (Direct DB)\n');

  try {
    // Get a volunteer
    const volunteer = await prisma.volunteer.findFirst({
      where: { status: 'ACTIVE' },
    });

    if (!volunteer) {
      console.log('❌ No active volunteer found');
      return;
    }

    console.log(`Using volunteer ID: ${volunteer.id}\n`);

    // Get shelter and offer
    const shelter = await prisma.shelter.findFirst();
    const offer = await prisma.offer.findFirst();

    if (!shelter || !offer) {
      console.log('❌ No shelter or offer found');
      return;
    }

    // Create two overlapping errands for tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    console.log('Creating Errand 1: 09:00-11:00');
    const errand1 = await prisma.errand.create({
      data: {
        shelterId: shelter.id,
        offerId: offer.id,
        scheduledDate: tomorrow,
        startTime: '09:00',
        endTime: '11:00',
        recurrenceType: 'ONCE',
        status: 'SCHEDULED',
        isPaid: false,
      },
    });
    console.log(`✅ Created Errand 1: ${errand1.id}\n`);

    console.log('Creating Errand 2: 10:00-12:00 (overlaps!)');
    const errand2 = await prisma.errand.create({
      data: {
        shelterId: shelter.id,
        offerId: offer.id,
        scheduledDate: tomorrow,
        startTime: '10:00',
        endTime: '12:00',
        recurrenceType: 'ONCE',
        status: 'SCHEDULED',
        isPaid: false,
      },
    });
    console.log(`✅ Created Errand 2: ${errand2.id}\n`);

    console.log('Creating Errand 3: 13:00-15:00 (no overlap)');
    const errand3 = await prisma.errand.create({
      data: {
        shelterId: shelter.id,
        offerId: offer.id,
        scheduledDate: tomorrow,
        startTime: '13:00',
        endTime: '15:00',
        recurrenceType: 'ONCE',
        status: 'SCHEDULED',
        isPaid: false,
      },
    });
    console.log(`✅ Created Errand 3: ${errand3.id}\n`);

    // Test via API
    console.log('Now test via API:');
    console.log(`curl -X POST http://localhost:3001/api/errands/${errand1.id}/claim -H "Content-Type: application/json" -d '{"volunteerId": "${volunteer.id}"}'`);
    console.log('');
    console.log(`curl -X POST http://localhost:3001/api/errands/${errand2.id}/claim -H "Content-Type: application/json" -d '{"volunteerId": "${volunteer.id}"}'`);
    console.log('(Should fail with overlap error)');
    console.log('');
    console.log(`curl -X POST http://localhost:3001/api/errands/${errand3.id}/claim -H "Content-Type: application/json" -d '{"volunteerId": "${volunteer.id}"}'`);
    console.log('');
    console.log('Errand IDs created for testing:');
    console.log(`  Errand 1: ${errand1.id}`);
    console.log(`  Errand 2: ${errand2.id}`);
    console.log(`  Errand 3: ${errand3.id}`);
    console.log(`  Volunteer: ${volunteer.id}`);
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testOverlapValidation();
