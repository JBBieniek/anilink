import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../src/generated/prisma/client.js";

// Create Prisma adapter with SQLite file config
const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL || "file:./prisma/dev.db",
});

// Create Prisma client with adapter
const prisma = new PrismaClient({ adapter });

// Helper to get random item from array
function randomItem<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Helper to get random items from array
function randomItems<T>(arr: readonly T[], count: number): T[] {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

// Helper to generate a date in the past
function daysAgo(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

// Helper to generate a date in the future
function daysFromNow(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

// Skill requirements for different animal types
const speciesSkillMap: Record<string, string[]> = {
  DOG: ["dog_walking", "feeding", "grooming", "training", "socialization"],
  CAT: ["cat_care", "feeding", "grooming", "socialization"],
  BIRD: ["bird_care", "feeding", "cleaning"],
  RABBIT: ["small_animal_care", "feeding", "cleaning"],
  MOUSE: ["small_animal_care", "feeding", "cleaning"],
  REPTILE: ["small_animal_care", "feeding", "cleaning"],
  HORSE: ["dog_walking", "feeding", "grooming", "transport"], // Reuses dog_walking for large animals
  OTHER: ["small_animal_care", "feeding", "cleaning"],
};

// Auto-verify thresholds (must match autoVerify.ts)
const AUTO_VERIFY_THRESHOLDS: Record<string, number> = {
  dog_walking: 5,
  cat_care: 5,
  small_animal_care: 8,
  bird_care: 8,
  cleaning: 3,
  feeding: 3,
  grooming: 10,
  transport: 5,
  medical_assistance: 15,
  training: 10,
  photography: 5,
  socialization: 5,
};

// Activity type to skill mapping (must match shared schemas)
const activityToSkillMap: Record<string, string> = {
  walk: "dog_walking",
  feed: "feeding",
  clean: "cleaning",
  groom: "grooming",
  play: "socialization",
  medical: "medical_assistance",
  transport: "transport",
  training: "training",
  photo: "photography",
  other: "socialization",
};

// Generate animal requirements based on distribution plan
function generateAnimalRequirements(species: string): { minLevel: number; requiredSkills: string[] } {
  const roll = Math.random();
  const speciesSkills = speciesSkillMap[species] || speciesSkillMap.OTHER;

  if (roll > 0.85) {
    // 15% - Experienced only (level 5-10, 2-3 specialized skills)
    const minLevel = 5 + Math.floor(Math.random() * 6);
    const numSkills = 2 + Math.floor(Math.random() * 2);
    const requiredSkills = randomItems(speciesSkills, Math.min(numSkills, speciesSkills.length));
    // Add medical assistance for high-level requirements (50% chance)
    if (minLevel >= 7 && Math.random() > 0.5 && !requiredSkills.includes("medical_assistance")) {
      requiredSkills.push("medical_assistance");
    }
    return { minLevel, requiredSkills };
  } else if (roll > 0.60) {
    // 25% - Beginner friendly (level 1-4, 1 basic skill)
    const minLevel = 1 + Math.floor(Math.random() * 4);
    const basicSkills = speciesSkills.filter(s => ["feeding", "cleaning", "socialization"].includes(s));
    const requiredSkills = basicSkills.length > 0 ? randomItems(basicSkills, 1) : [];
    return { minLevel, requiredSkills };
  } else {
    // 60% - No requirements
    return { minLevel: 0, requiredSkills: [] };
  }
}

// Data pools for realistic generation
const dogBreeds = [
  "Golden Retriever", "Labrador", "German Shepherd", "Beagle", "Bulldog",
  "Poodle", "Rottweiler", "Yorkshire Terrier", "Boxer", "Dachshund",
  "Siberian Husky", "Doberman", "Great Dane", "Shih Tzu", "Boston Terrier",
  "Pomeranian", "Havanese", "Shetland Sheepdog", "Cavalier King Charles",
  "Pembroke Welsh Corgi", "Australian Shepherd", "Miniature Schnauzer",
  "Cocker Spaniel", "Border Collie", "Pit Bull Mix", "Mixed Breed"
];

const catBreeds = [
  "Persian", "Maine Coon", "Siamese", "British Shorthair", "Ragdoll",
  "Bengal", "Abyssinian", "Birman", "Oriental Shorthair", "Sphynx",
  "Devon Rex", "Scottish Fold", "American Shorthair", "Norwegian Forest",
  "Russian Blue", "Domestic Shorthair", "Domestic Longhair", "Tabby Mix"
];

// Bird breeds
const birdBreeds = [
  { breed: "Cockatiel", description: "Cheerful bird who loves to whistle" },
  { breed: "Parakeet", description: "Colorful and chatty bird" },
  { breed: "Canary", description: "Beautiful singer with bright plumage" },
  { breed: "Finch", description: "Active and social little bird" },
  { breed: "Lovebird", description: "Affectionate and playful companion" },
  { breed: "Cockatoo", description: "Intelligent and cuddly bird" },
  { breed: "African Grey", description: "Highly intelligent talking parrot" },
  { breed: "Budgerigar", description: "Friendly and easy to train" },
];

const birdNames = [
  "Tweety", "Sky", "Sunny", "Kiwi", "Mango", "Rio", "Blue", "Coco",
  "Pepper", "Pearl", "Jasper", "Angel", "Skittles", "Phoenix", "Ziggy"
];

// Rabbit breeds
const rabbitBreeds = [
  { breed: "Holland Lop", description: "Adorable bunny with floppy ears" },
  { breed: "Netherland Dwarf", description: "Tiny and curious bunny" },
  { breed: "Mini Rex", description: "Soft velvety fur, very friendly" },
  { breed: "Lionhead", description: "Fluffy mane around the head" },
  { breed: "Flemish Giant", description: "Gentle giant of the rabbit world" },
  { breed: "Dutch Rabbit", description: "Classic markings, very social" },
  { breed: "English Angora", description: "Long fluffy wool, needs grooming" },
  { breed: "Mini Lop", description: "Compact and playful" },
];

const rabbitNames = [
  "Thumper", "Bun-Bun", "Clover", "Hazel", "Cotton", "Snowball", "Pepper",
  "Cinnamon", "Oreo", "Maple", "Honey", "Caramel", "Flopsy", "Mopsy", "Peter"
];

// Mouse/small rodent breeds
const mouseBreeds = [
  { breed: "Fancy Mouse", description: "Curious and social pet mouse" },
  { breed: "Syrian Hamster", description: "Active hamster who loves running" },
  { breed: "Dwarf Hamster", description: "Tiny and fast little friend" },
  { breed: "Guinea Pig", description: "Friendly and social guinea pig" },
  { breed: "Gerbil", description: "Active and loves to dig tunnels" },
  { breed: "Chinchilla", description: "Soft and fluffy chinchilla" },
  { breed: "Rat", description: "Highly intelligent and trainable" },
  { breed: "Degu", description: "Social and curious rodent" },
];

const mouseNames = [
  "Nibbles", "Whiskers", "Peanut", "Button", "Squeaky", "Chester", "Gizmo",
  "Pip", "Fuzz", "Scooter", "Biscuit", "Nugget", "Patches", "Teddy", "Mochi"
];

// Reptile breeds
const reptileBreeds = [
  { breed: "Leopard Gecko", description: "Docile and easy to handle gecko" },
  { breed: "Bearded Dragon", description: "Friendly and enjoys handling" },
  { breed: "Ball Python", description: "Gentle snake, great for beginners" },
  { breed: "Corn Snake", description: "Colorful and easy to care for" },
  { breed: "Red-Eared Slider", description: "Active aquatic turtle" },
  { breed: "Blue-Tongued Skink", description: "Docile lizard with blue tongue" },
  { breed: "Crested Gecko", description: "Low maintenance, handleable gecko" },
  { breed: "Russian Tortoise", description: "Hardy tortoise, long-lived" },
];

const reptileNames = [
  "Spike", "Rex", "Draco", "Scales", "Ziggy", "Jade", "Ember", "Rusty",
  "Slinky", "Flash", "Terra", "Rocky", "Blaze", "Shadow", "Onyx"
];

// Horse breeds
const horseBreeds = [
  { breed: "Quarter Horse", description: "Versatile and calm temperament" },
  { breed: "Thoroughbred", description: "Athletic and spirited horse" },
  { breed: "Arabian", description: "Elegant and intelligent breed" },
  { breed: "Paint Horse", description: "Colorful coat patterns, friendly" },
  { breed: "Appaloosa", description: "Spotted coat, good trail horse" },
  { breed: "Morgan", description: "Compact and versatile breed" },
  { breed: "Mustang", description: "Wild spirit, needs experienced handler" },
  { breed: "Miniature Horse", description: "Tiny and adorable companion" },
];

const horseNames = [
  "Spirit", "Thunder", "Star", "Shadow", "Bella", "Storm", "Duke", "Apollo",
  "Luna", "Midnight", "Copper", "Scout", "Ginger", "Patches", "Dusty"
];

// Other animals (misc)
const otherAnimals = [
  { breed: "Ferret", description: "Playful and mischievous ferret" },
  { breed: "Hedgehog", description: "Cute spiky friend" },
  { breed: "Sugar Glider", description: "Nocturnal gliding marsupial" },
  { breed: "Potbelly Pig", description: "Intelligent and affectionate pig" },
  { breed: "Goat", description: "Friendly farm companion" },
  { breed: "Alpaca", description: "Gentle and curious fiber animal" },
];

const dogNames = [
  "Max", "Bella", "Charlie", "Luna", "Cooper", "Daisy", "Buddy", "Sadie",
  "Rocky", "Molly", "Bear", "Bailey", "Duke", "Maggie", "Tucker", "Sophie",
  "Jack", "Chloe", "Oliver", "Penny", "Zeus", "Zoey", "Winston", "Stella",
  "Bentley", "Nala", "Milo", "Rosie", "Leo", "Gracie", "Murphy", "Ruby",
  "Finn", "Lily", "Bruno", "Lola", "Oscar", "Willow", "Teddy", "Coco"
];

const catNames = [
  "Whiskers", "Shadow", "Luna", "Oliver", "Milo", "Simba", "Nala", "Leo",
  "Bella", "Charlie", "Lucy", "Max", "Cleo", "Oscar", "Lily", "Tiger",
  "Smokey", "Ginger", "Oreo", "Mittens", "Princess", "Salem", "Felix",
  "Jasper", "Chloe", "Tigger", "Patches", "Pepper", "Boots", "Socks"
];

const firstNames = [
  "James", "Emma", "Liam", "Olivia", "Noah", "Ava", "William", "Sophia",
  "Benjamin", "Isabella", "Lucas", "Mia", "Henry", "Charlotte", "Alexander",
  "Amelia", "Sebastian", "Harper", "Jack", "Evelyn", "Daniel", "Abigail",
  "Michael", "Emily", "Owen", "Elizabeth", "Samuel", "Sofia", "David", "Ella",
  "Joseph", "Victoria", "Carter", "Grace", "John", "Chloe", "Luke", "Camila",
  "Anthony", "Penelope", "Isaac", "Riley", "Dylan", "Layla", "Leo", "Zoey"
];

const lastNames = [
  "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller",
  "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez",
  "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin",
  "Lee", "Thompson", "White", "Harris", "Clark", "Lewis", "Robinson", "Walker"
];

// Skill types that match the shared schema
const skills = [
  "dog_walking", "cat_care", "small_animal_care", "bird_care",
  "cleaning", "feeding", "grooming", "transport",
  "medical_assistance", "training", "photography", "socialization"
] as const;

const animalTraits = [
  "friendly", "energetic", "calm", "shy", "playful",
  "independent", "affectionate", "good_with_kids", "good_with_dogs",
  "good_with_cats", "needs_training", "senior_friendly", "high_energy", "low_maintenance"
];

const activityNotes = {
  WALK: [
    "Great walk! Very well-behaved today.",
    "Loved the park! Played fetch for 20 minutes.",
    "Met some other dogs, very social.",
    "A bit stubborn today, but still good exercise.",
    "Walked the long trail. Good stamina!",
    "Stopped by the lake. Loves water!",
    "Perfect weather for a walk.",
    "Practice recall training during walk.",
  ],
  FEED: [
    "Ate all food quickly. Good appetite!",
    "Left some kibble, may need diet adjustment.",
    "Fed special diet as prescribed.",
    "Gave treats after good behavior.",
  ],
  CLEAN: [
    "Deep cleaned kennel area.",
    "Changed bedding and sanitized.",
    "Spot cleaning completed.",
    "Full facility cleaning.",
  ],
  PLAY: [
    "Played with toys for 30 minutes.",
    "Loved the laser pointer!",
    "Played tug-of-war. Very strong!",
    "Socialization play with other animals.",
  ],
  GROOM: [
    "Brushed coat, looking great!",
    "Trimmed nails successfully.",
    "Bath time - much cleaner now!",
    "Removed some mats from fur.",
  ],
  MEDICAL: [
    "Administered medication as scheduled.",
    "Checked vitals, all normal.",
    "Applied flea treatment.",
    "Post-surgery checkup, healing well.",
  ],
  TRAINING: [
    "Worked on basic commands: sit, stay.",
    "Leash training practice.",
    "Socialization exercises.",
    "Crate training session.",
  ],
};

async function main() {
  console.log("🌱 Seeding database with extended test data...\n");

  // Clean up existing data
  console.log("🧹 Cleaning up existing data...");
  await prisma.skillAttestation.deleteMany();
  await prisma.volunteerRequest.deleteMany();
  await prisma.activityHistory.deleteMany();
  await prisma.errand.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.volunteer.deleteMany();
  await prisma.animal.deleteMany();
  await prisma.user.deleteMany();
  await prisma.shelter.deleteMany();

  // ============================================
  // SHELTERS (12 total - various sizes and locations)
  // ============================================
  console.log("🏠 Creating shelters...");

  const shelterData = [
    // Large shelters (high activity)
    { name: "Happy Paws Shelter", address: "123 Main Street", city: "New York", country: "USA", phone: "+1-555-0101", email: "contact@happypaws.org", website: "https://happypaws.org" },
    { name: "Furry Friends Haven", address: "456 Oak Avenue", city: "Los Angeles", country: "USA", phone: "+1-555-0202", email: "info@furryfriends.org", website: "https://furryfriends.org" },
    { name: "Second Chance Animal Rescue", address: "789 Elm Road", city: "Chicago", country: "USA", phone: "+1-555-0303", email: "help@secondchance.org" },

    // Medium shelters
    { name: "Paws & Claws Sanctuary", address: "321 Cedar Lane", city: "Houston", country: "USA", phone: "+1-555-0404", email: "adopt@pawsclaws.org", website: "https://pawsclaws.org" },
    { name: "Lucky Dog Rescue", address: "654 Pine Street", city: "Phoenix", country: "USA", phone: "+1-555-0505", email: "info@luckydog.org" },
    { name: "Whisker Wonderland", address: "987 Maple Drive", city: "Philadelphia", country: "USA", phone: "+1-555-0606", email: "cats@whiskerwonderland.org", website: "https://whiskerwonderland.org" },

    // Smaller shelters
    { name: "Safe Haven Animal Shelter", address: "147 Birch Road", city: "San Antonio", country: "USA", phone: "+1-555-0707", email: "contact@safehaven.org" },
    { name: "Forever Home Foundation", address: "258 Willow Way", city: "San Diego", country: "USA", phone: "+1-555-0808", email: "adopt@foreverhome.org", website: "https://foreverhome.org" },
    { name: "Tail Waggers Rescue", address: "369 Spruce Court", city: "Dallas", country: "USA", phone: "+1-555-0909", email: "wag@tailwaggers.org" },

    // International shelters
    { name: "London Animal Rescue", address: "42 Baker Street", city: "London", country: "UK", phone: "+44-20-5550-1010", email: "help@londonrescue.org.uk", website: "https://londonrescue.org.uk" },
    { name: "Toronto Pet Haven", address: "100 Queen Street", city: "Toronto", country: "Canada", phone: "+1-416-555-1111", email: "pets@torontohaven.ca", website: "https://torontohaven.ca" },
    { name: "Sydney Animal Care", address: "55 Harbour Road", city: "Sydney", country: "Australia", phone: "+61-2-5550-1212", email: "care@sydneyanimals.org.au" },
  ];

  const shelters = await Promise.all(
    shelterData.map(data => prisma.shelter.create({ data }))
  );

  // ============================================
  // USERS & VOLUNTEERS (35 volunteers + admins)
  // ============================================
  console.log("👥 Creating users and volunteers...");

  // Create admin users for each shelter
  const adminUsers = await Promise.all(
    shelters.map((shelter, i) =>
      prisma.user.create({
        data: {
          email: `admin${i + 1}@${shelter.name.toLowerCase().replace(/\s+/g, "")}.org`,
          name: `${randomItem(firstNames)} ${randomItem(lastNames)}`,
          role: "SHELTER_ADMIN",
          shelterId: shelter.id,
        },
      })
    )
  );

  // Create volunteer users with varied scenarios
  const volunteerStatuses = ["ACTIVE", "ACTIVE", "ACTIVE", "ACTIVE", "PENDING", "INACTIVE", "SUSPENDED"] as const;
  const grades = [0, 5, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9, 10]; // 0-10 scale, weighted towards higher grades

  const volunteerUsersData: Array<{ name: string; email: string }> = [];
  for (let i = 0; i < 35; i++) {
    const firstName = randomItem(firstNames);
    const lastName = randomItem(lastNames);
    volunteerUsersData.push({
      name: `${firstName} ${lastName}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@email.com`,
    });
  }

  const volunteerUsers = await Promise.all(
    volunteerUsersData.map(data =>
      prisma.user.create({
        data: {
          ...data,
          role: "VOLUNTEER",
        },
      })
    )
  );

  // Create volunteer records with realistic scenarios
  const volunteers = await Promise.all(
    volunteerUsers.map(async (user, i) => {
      const status = randomItem(volunteerStatuses);
      const shelter = randomItem(shelters);
      const grade = status === "PENDING" ? 0 : randomItem(grades);
      const volunteerSkills = randomItems(skills, Math.floor(Math.random() * 5) + 1);

      // Create realistic availability
      const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
      const availability: Record<string, Array<{ start: string; end: string }>> = {};
      const workingDays = randomItems(days, Math.floor(Math.random() * 4) + 1);

      for (const day of workingDays) {
        const startHour = 7 + Math.floor(Math.random() * 5); // 7-11
        const endHour = startHour + 4 + Math.floor(Math.random() * 6); // 4-9 hours later
        availability[day] = [{
          start: `${startHour.toString().padStart(2, "0")}:00`,
          end: `${Math.min(endHour, 21).toString().padStart(2, "0")}:00`,
        }];
      }

      // Long-term volunteers (created months ago)
      const isLongTerm = i < 8;
      const createdAt = isLongTerm ? daysAgo(180 + Math.floor(Math.random() * 365)) : daysAgo(Math.floor(Math.random() * 60));

      return prisma.volunteer.create({
        data: {
          userId: user.id,
          shelterId: shelter.id,
          status,
          grade,
          skills: JSON.stringify(volunteerSkills),
          availability: JSON.stringify(availability),
          emergencyContact: `+1-555-${(1000 + i).toString()}`,
          notes: isLongTerm ? "Long-term dedicated volunteer. Very reliable." : undefined,
          verifiedAt: status === "ACTIVE" ? createdAt : undefined,
          createdAt,
          updatedAt: createdAt,
        },
      });
    })
  );

  // ============================================
  // ANIMALS (100 total with all 8 species)
  // ============================================
  console.log("🐾 Creating animals...");

  const animalStatuses = ["AVAILABLE", "AVAILABLE", "AVAILABLE", "PENDING", "ADOPTED", "FOSTERED"] as const;
  const animals: Awaited<ReturnType<typeof prisma.animal.create>>[] = [];

  // Helper to generate unique names
  function generateUniqueName(namePool: string[], usedNames: Set<string>, index: number): string {
    let name = randomItem(namePool);
    if (usedNames.has(name)) {
      name = `${name}${index}`;
    }
    usedNames.add(name);
    return name;
  }

  // Generate dogs (35)
  const usedDogNames = new Set<string>();
  for (let i = 0; i < 35; i++) {
    const name = generateUniqueName(dogNames, usedDogNames, i);
    const breed = randomItem(dogBreeds);
    const age = Math.floor(Math.random() * 14) + 1;
    const status = randomItem(animalStatuses);
    const shelter = randomItem(shelters);
    const isLongStay = i < 8;
    const createdAt = isLongStay ? daysAgo(180 + Math.floor(Math.random() * 180)) : daysAgo(Math.floor(Math.random() * 90));
    const baseTraits = age > 7 ? ["calm", "senior_friendly"] : age < 2 ? ["playful", "energetic", "needs_training"] : ["friendly"];
    const extraTraits = randomItems(animalTraits.filter(t => !baseTraits.includes(t)), Math.floor(Math.random() * 3));
    const requirements = generateAnimalRequirements("DOG");

    animals.push(
      await prisma.animal.create({
        data: {
          name,
          species: "DOG",
          breed,
          age,
          description: `${age > 7 ? "Senior" : age < 2 ? "Young" : "Adult"} ${breed.toLowerCase()}. ${age > 7 ? "Calm and gentle." : age < 2 ? "Playful and energetic!" : "Well-trained and friendly."}`,
          status,
          traits: JSON.stringify([...baseTraits, ...extraTraits]),
          shelterId: shelter.id,
          minLevel: requirements.minLevel,
          requiredSkills: requirements.requiredSkills.length > 0 ? JSON.stringify(requirements.requiredSkills) : null,
          createdAt,
          updatedAt: createdAt,
        },
      })
    );
  }

  // Generate cats (25)
  const usedCatNames = new Set<string>();
  for (let i = 0; i < 25; i++) {
    const name = generateUniqueName(catNames, usedCatNames, i);
    const breed = randomItem(catBreeds);
    const age = Math.floor(Math.random() * 18) + 1;
    const status = randomItem(animalStatuses);
    const shelter = randomItem(shelters);
    const createdAt = daysAgo(Math.floor(Math.random() * 120));
    const baseTraits = age > 10 ? ["calm", "independent", "senior_friendly"] : age < 2 ? ["playful", "energetic"] : ["independent", "affectionate"];
    const extraTraits = randomItems(animalTraits.filter(t => !baseTraits.includes(t)), Math.floor(Math.random() * 2));
    const requirements = generateAnimalRequirements("CAT");

    animals.push(
      await prisma.animal.create({
        data: {
          name,
          species: "CAT",
          breed,
          age,
          description: `${age > 10 ? "Senior" : age < 2 ? "Kitten" : "Adult"} ${breed.toLowerCase()}. ${age > 10 ? "Loves quiet spaces and naps." : age < 2 ? "Playful and curious!" : "Independent but affectionate."}`,
          status,
          traits: JSON.stringify([...baseTraits, ...extraTraits]),
          shelterId: shelter.id,
          minLevel: requirements.minLevel,
          requiredSkills: requirements.requiredSkills.length > 0 ? JSON.stringify(requirements.requiredSkills) : null,
          createdAt,
          updatedAt: createdAt,
        },
      })
    );
  }

  // Generate birds (10)
  const usedBirdNames = new Set<string>();
  for (let i = 0; i < 10; i++) {
    const name = generateUniqueName(birdNames, usedBirdNames, i);
    const birdData = randomItem(birdBreeds);
    const age = Math.floor(Math.random() * 15) + 1;
    const status = randomItem(animalStatuses);
    const shelter = randomItem(shelters);
    const createdAt = daysAgo(Math.floor(Math.random() * 90));
    const traits = randomItems(["friendly", "playful", "calm", "independent", "affectionate"], 2 + Math.floor(Math.random() * 2));
    const requirements = generateAnimalRequirements("BIRD");

    animals.push(
      await prisma.animal.create({
        data: {
          name,
          species: "BIRD",
          breed: birdData.breed,
          age,
          description: birdData.description,
          status,
          traits: JSON.stringify(traits),
          shelterId: shelter.id,
          minLevel: requirements.minLevel,
          requiredSkills: requirements.requiredSkills.length > 0 ? JSON.stringify(requirements.requiredSkills) : null,
          createdAt,
          updatedAt: createdAt,
        },
      })
    );
  }

  // Generate rabbits (8)
  const usedRabbitNames = new Set<string>();
  for (let i = 0; i < 8; i++) {
    const name = generateUniqueName(rabbitNames, usedRabbitNames, i);
    const rabbitData = randomItem(rabbitBreeds);
    const age = Math.floor(Math.random() * 10) + 1;
    const status = randomItem(animalStatuses);
    const shelter = randomItem(shelters);
    const createdAt = daysAgo(Math.floor(Math.random() * 60));
    const traits = randomItems(["friendly", "calm", "playful", "shy", "affectionate", "low_maintenance"], 2 + Math.floor(Math.random() * 2));
    const requirements = generateAnimalRequirements("RABBIT");

    animals.push(
      await prisma.animal.create({
        data: {
          name,
          species: "RABBIT",
          breed: rabbitData.breed,
          age,
          description: rabbitData.description,
          status,
          traits: JSON.stringify(traits),
          shelterId: shelter.id,
          minLevel: requirements.minLevel,
          requiredSkills: requirements.requiredSkills.length > 0 ? JSON.stringify(requirements.requiredSkills) : null,
          createdAt,
          updatedAt: createdAt,
        },
      })
    );
  }

  // Generate mice/small rodents (8)
  const usedMouseNames = new Set<string>();
  for (let i = 0; i < 8; i++) {
    const name = generateUniqueName(mouseNames, usedMouseNames, i);
    const mouseData = randomItem(mouseBreeds);
    const age = Math.floor(Math.random() * 4) + 1;
    const status = randomItem(animalStatuses);
    const shelter = randomItem(shelters);
    const createdAt = daysAgo(Math.floor(Math.random() * 45));
    const traits = randomItems(["friendly", "playful", "energetic", "shy", "low_maintenance"], 2 + Math.floor(Math.random() * 2));
    const requirements = generateAnimalRequirements("MOUSE");

    animals.push(
      await prisma.animal.create({
        data: {
          name,
          species: "MOUSE",
          breed: mouseData.breed,
          age,
          description: mouseData.description,
          status,
          traits: JSON.stringify(traits),
          shelterId: shelter.id,
          minLevel: requirements.minLevel,
          requiredSkills: requirements.requiredSkills.length > 0 ? JSON.stringify(requirements.requiredSkills) : null,
          createdAt,
          updatedAt: createdAt,
        },
      })
    );
  }

  // Generate reptiles (6)
  const usedReptileNames = new Set<string>();
  for (let i = 0; i < 6; i++) {
    const name = generateUniqueName(reptileNames, usedReptileNames, i);
    const reptileData = randomItem(reptileBreeds);
    const age = Math.floor(Math.random() * 20) + 1;
    const status = randomItem(animalStatuses);
    const shelter = randomItem(shelters);
    const createdAt = daysAgo(Math.floor(Math.random() * 90));
    const traits = randomItems(["calm", "independent", "low_maintenance"], 1 + Math.floor(Math.random() * 2));
    const requirements = generateAnimalRequirements("REPTILE");

    animals.push(
      await prisma.animal.create({
        data: {
          name,
          species: "REPTILE",
          breed: reptileData.breed,
          age,
          description: reptileData.description,
          status,
          traits: JSON.stringify(traits),
          shelterId: shelter.id,
          minLevel: requirements.minLevel,
          requiredSkills: requirements.requiredSkills.length > 0 ? JSON.stringify(requirements.requiredSkills) : null,
          createdAt,
          updatedAt: createdAt,
        },
      })
    );
  }

  // Generate horses (4)
  const usedHorseNames = new Set<string>();
  for (let i = 0; i < 4; i++) {
    const name = generateUniqueName(horseNames, usedHorseNames, i);
    const horseData = randomItem(horseBreeds);
    const age = Math.floor(Math.random() * 25) + 1;
    const status = randomItem(animalStatuses);
    const shelter = randomItem(shelters);
    const createdAt = daysAgo(Math.floor(Math.random() * 120));
    const traits = randomItems(["friendly", "calm", "energetic", "needs_training", "high_energy"], 2 + Math.floor(Math.random() * 2));
    const requirements = generateAnimalRequirements("HORSE");

    animals.push(
      await prisma.animal.create({
        data: {
          name,
          species: "HORSE",
          breed: horseData.breed,
          age,
          description: horseData.description,
          status,
          traits: JSON.stringify(traits),
          shelterId: shelter.id,
          minLevel: requirements.minLevel,
          requiredSkills: requirements.requiredSkills.length > 0 ? JSON.stringify(requirements.requiredSkills) : null,
          createdAt,
          updatedAt: createdAt,
        },
      })
    );
  }

  // Generate other animals (4)
  for (let i = 0; i < 4; i++) {
    const otherData = randomItem(otherAnimals);
    const age = Math.floor(Math.random() * 8) + 1;
    const status = randomItem(animalStatuses);
    const shelter = randomItem(shelters);
    const createdAt = daysAgo(Math.floor(Math.random() * 60));
    const traits = randomItems(["friendly", "calm", "playful", "shy", "low_maintenance"], 2 + Math.floor(Math.random() * 2));
    const requirements = generateAnimalRequirements("OTHER");

    animals.push(
      await prisma.animal.create({
        data: {
          name: `${randomItem(["Fluffy", "Nibbles", "Patches", "Snowball", "Pepper", "Cinnamon", "Cookie", "Mochi"])}${i}`,
          species: "OTHER",
          breed: otherData.breed,
          age,
          description: otherData.description,
          status,
          traits: JSON.stringify(traits),
          shelterId: shelter.id,
          minLevel: requirements.minLevel,
          requiredSkills: requirements.requiredSkills.length > 0 ? JSON.stringify(requirements.requiredSkills) : null,
          createdAt,
          updatedAt: createdAt,
        },
      })
    );
  }

  // ============================================
  // OFFERS (25 total across shelters)
  // ============================================
  console.log("📋 Creating offers...");

  // XP multipliers based on task difficulty/specialization
  // Simple tasks: 0.8x-1.0x, Standard: 1.0x, Specialized: 1.2x-1.5x, Difficult: 1.5x-2.0x
  const offerTemplates = [
    { type: "WALK", name: "Morning Dog Walk", description: "Walk dogs in the morning", estimatedMinutes: 60, isPaid: false, xpMultiplier: 1.0 },
    { type: "WALK", name: "Afternoon Dog Walk", description: "Walk dogs in the afternoon", estimatedMinutes: 60, isPaid: false, xpMultiplier: 1.0 },
    { type: "WALK", name: "Evening Dog Walk", description: "Walk dogs in the evening", estimatedMinutes: 45, isPaid: false, xpMultiplier: 0.9 },
    { type: "CLEAN", name: "Kennel Cleaning", description: "Clean and sanitize kennels", estimatedMinutes: 120, isPaid: false, xpMultiplier: 1.2 },
    { type: "CLEAN", name: "Cat Room Cleaning", description: "Clean cat areas and litter boxes", estimatedMinutes: 90, isPaid: false, xpMultiplier: 1.1 },
    { type: "FEED", name: "Morning Feeding", description: "Prepare and distribute morning meals", estimatedMinutes: 60, isPaid: false, xpMultiplier: 0.8 },
    { type: "FEED", name: "Evening Feeding", description: "Prepare and distribute evening meals", estimatedMinutes: 60, isPaid: false, xpMultiplier: 0.8 },
    { type: "GROOM", name: "Basic Grooming", description: "Brush coats and basic grooming", estimatedMinutes: 45, isPaid: false, xpMultiplier: 1.3 },
    { type: "GROOM", name: "Professional Grooming Assistant", description: "Assist with professional grooming sessions", estimatedMinutes: 120, isPaid: true, hourlyRate: 15, xpMultiplier: 1.5 },
    { type: "SOCIALIZE", name: "Cat Socialization", description: "Spend time socializing with cats", estimatedMinutes: 60, isPaid: false, xpMultiplier: 0.9 },
    { type: "SOCIALIZE", name: "Puppy Socialization", description: "Help socialize puppies", estimatedMinutes: 60, isPaid: false, xpMultiplier: 1.0 },
    { type: "TRANSPORT", name: "Vet Transport", description: "Transport animals to vet appointments", estimatedMinutes: 120, isPaid: true, hourlyRate: 20, xpMultiplier: 1.4 },
    { type: "TRANSPORT", name: "Adoption Event Transport", description: "Transport animals to adoption events", estimatedMinutes: 180, isPaid: true, hourlyRate: 18, xpMultiplier: 1.3 },
    { type: "ADMIN", name: "Front Desk Assistance", description: "Help with front desk duties", estimatedMinutes: 240, isPaid: false, xpMultiplier: 0.7 },
    { type: "ADMIN", name: "Data Entry", description: "Update animal records and database", estimatedMinutes: 120, isPaid: false, xpMultiplier: 0.6 },
    { type: "EVENT", name: "Adoption Event Helper", description: "Help at weekend adoption events", estimatedMinutes: 240, isPaid: false, xpMultiplier: 1.2 },
    { type: "EVENT", name: "Fundraising Event Support", description: "Support fundraising activities", estimatedMinutes: 180, isPaid: false, xpMultiplier: 1.1 },
    { type: "OTHER", name: "Photography Session", description: "Take photos of animals for adoption listings", estimatedMinutes: 120, isPaid: false, xpMultiplier: 1.0 },
    { type: "OTHER", name: "Foster Orientation", description: "Help orient new foster families", estimatedMinutes: 90, isPaid: false, xpMultiplier: 1.2 },
    // High-difficulty specialized offers
    { type: "MEDICAL", name: "Medical Care Assistant", description: "Help staff administer medications and treatments", estimatedMinutes: 90, isPaid: true, hourlyRate: 22, xpMultiplier: 1.8 },
    { type: "TRAINING", name: "Behavior Training Session", description: "Work with animals on behavior modification", estimatedMinutes: 60, isPaid: false, xpMultiplier: 1.5 },
    { type: "TRAINING", name: "Obedience Training Helper", description: "Assist with basic obedience training", estimatedMinutes: 45, isPaid: false, xpMultiplier: 1.3 },
  ] as const;

  const offers: Awaited<ReturnType<typeof prisma.offer.create>>[] = [];

  // Create varied offers for each shelter
  for (const shelter of shelters) {
    const shelterOffers = randomItems([...offerTemplates], 4 + Math.floor(Math.random() * 4));

    for (const template of shelterOffers) {
      offers.push(
        await prisma.offer.create({
          data: {
            shelterId: shelter.id,
            type: template.type,
            name: template.name,
            description: template.description,
            isPaid: template.isPaid,
            hourlyRate: template.isPaid ? (template as { hourlyRate?: number }).hourlyRate : undefined,
            estimatedMinutes: template.estimatedMinutes,
            xpMultiplier: template.xpMultiplier,
            status: Math.random() > 0.1 ? "ACTIVE" : "PAUSED",
          },
        })
      );
    }
  }

  // ============================================
  // ERRANDS (60 total with various statuses)
  // ============================================
  console.log("📅 Creating errands...");

  const errandStatuses = ["SCHEDULED", "SCHEDULED", "IN_PROGRESS", "COMPLETED", "COMPLETED", "COMPLETED", "CANCELLED", "NO_SHOW"] as const;
  const recurrenceTypes = ["ONCE", "ONCE", "ONCE", "WEEKLY", "BIWEEKLY", "DAILY"] as const;
  const errands: Awaited<ReturnType<typeof prisma.errand.create>>[] = [];

  // Get active volunteers only for errands
  const activeVolunteers = volunteers.filter(v => v.status === "ACTIVE");

  for (let i = 0; i < 60; i++) {
    const volunteer = randomItem(activeVolunteers);
    const shelterOffers = offers.filter(o => o.shelterId === volunteer.shelterId);

    if (shelterOffers.length === 0) continue;

    const offer = randomItem(shelterOffers);
    const status = randomItem(errandStatuses);
    const recurrence = randomItem(recurrenceTypes);

    // Determine if this errand should have an animal (walks and some others)
    const hasAnimal = ["WALK", "GROOM", "SOCIALIZE", "TRANSPORT"].includes(offer.type);
    const shelterAnimals = animals.filter(a => a.shelterId === volunteer.shelterId && a.species === "DOG");
    const animal = hasAnimal && shelterAnimals.length > 0 ? randomItem(shelterAnimals) : undefined;

    // Create realistic scheduling
    let scheduledDate: Date;
    let completedAt: Date | undefined;
    let cancelledAt: Date | undefined;
    let cancellationReason: string | undefined;

    if (status === "COMPLETED") {
      scheduledDate = daysAgo(Math.floor(Math.random() * 90) + 1);
      completedAt = scheduledDate;
    } else if (status === "CANCELLED" || status === "NO_SHOW") {
      scheduledDate = daysAgo(Math.floor(Math.random() * 30) + 1);
      cancelledAt = scheduledDate;
      cancellationReason = status === "NO_SHOW" ? "Volunteer did not show up" : randomItem([
        "Volunteer unavailable",
        "Weather conditions",
        "Animal adopted",
        "Schedule conflict",
      ]);
    } else if (status === "IN_PROGRESS") {
      scheduledDate = new Date();
    } else {
      scheduledDate = daysFromNow(Math.floor(Math.random() * 14) + 1);
    }

    const startHour = 7 + Math.floor(Math.random() * 10);
    const duration = Math.floor((offer.estimatedMinutes ?? 60) / 60) || 1;

    errands.push(
      await prisma.errand.create({
        data: {
          volunteerId: volunteer.id,
          shelterId: volunteer.shelterId,
          offerId: offer.id,
          animalId: animal?.id,
          status,
          isPaid: offer.isPaid,
          hourlyRate: offer.isPaid ? offer.hourlyRate : undefined,
          recurrenceType: recurrence,
          scheduledDate,
          startTime: `${startHour.toString().padStart(2, "0")}:00`,
          endTime: `${(startHour + duration).toString().padStart(2, "0")}:00`,
          recurrenceEndDate: recurrence !== "ONCE" ? daysFromNow(30 + Math.floor(Math.random() * 60)) : undefined,
          notes: Math.random() > 0.7 ? "Special instructions noted" : undefined,
          completedAt,
          cancelledAt,
          cancellationReason,
        },
      })
    );
  }

  // Create additional paid completed errands to ensure income data exists
  const paidOffers = offers.filter(o => o.isPaid && o.hourlyRate);
  if (paidOffers.length > 0) {
    console.log(`💰 Creating paid completed errands (${paidOffers.length} paid offers available)...`);
    for (let i = 0; i < 20; i++) {
      const volunteer = randomItem(activeVolunteers);
      const paidOffer = randomItem(paidOffers.filter(o => o.shelterId === volunteer.shelterId));

      if (!paidOffer) continue;

      const scheduledDate = daysAgo(Math.floor(Math.random() * 60) + 1);
      const startHour = 8 + Math.floor(Math.random() * 8);
      const duration = Math.floor((paidOffer.estimatedMinutes ?? 120) / 60) || 2;

      errands.push(
        await prisma.errand.create({
          data: {
            volunteerId: volunteer.id,
            shelterId: volunteer.shelterId,
            offerId: paidOffer.id,
            animalId: undefined,
            status: "COMPLETED",
            isPaid: true,
            hourlyRate: paidOffer.hourlyRate,
            recurrenceType: "ONCE",
            scheduledDate,
            startTime: `${startHour.toString().padStart(2, "0")}:00`,
            endTime: `${(startHour + duration).toString().padStart(2, "0")}:00`,
            completedAt: scheduledDate,
          },
        })
      );
    }
  }

  // ============================================
  // ACTIVITY HISTORY (150+ activities)
  // ============================================
  console.log("📊 Creating activity history...");

  const activityTypes = ["WALK", "FEED", "CLEAN", "GROOM", "PLAY", "MEDICAL", "TRANSPORT", "TRAINING", "PHOTO", "OTHER"] as const;

  // Create extensive history for long-term volunteers (realistic scenario)
  const longTermVolunteers = volunteers.filter(v => v.notes?.includes("Long-term"));

  let activityCount = 0;

  // Generate 150+ activities
  for (let i = 0; i < 160; i++) {
    // Favor long-term volunteers for more activities
    const volunteer = i < 80 && longTermVolunteers.length > 0
      ? randomItem(longTermVolunteers)
      : randomItem(activeVolunteers);

    const shelterAnimals = animals.filter(a => a.shelterId === volunteer.shelterId);
    const animal = Math.random() > 0.3 && shelterAnimals.length > 0 ? randomItem(shelterAnimals) : undefined;

    const activityType = randomItem(activityTypes);
    const durationMinutes = 15 + Math.floor(Math.random() * 120);
    const performedAt = daysAgo(Math.floor(Math.random() * 180));

    // Get relevant notes
    const notesArray = activityNotes[activityType as keyof typeof activityNotes] || ["Activity completed."];
    const notes = randomItem(notesArray);

    // Find matching errand if one exists
    const matchingErrand = errands.find(
      e => e.volunteerId === volunteer.id &&
           e.status === "COMPLETED" &&
           e.animalId === animal?.id
    );

    await prisma.activityHistory.create({
      data: {
        volunteerId: volunteer.id,
        shelterId: volunteer.shelterId,
        animalId: animal?.id,
        errandId: matchingErrand?.id,
        activityType,
        durationMinutes,
        notes,
        performedAt,
      },
    });
    activityCount++;
  }

  // Create "popular animals" scenario - some animals with many activities
  const popularAnimals = animals.filter(a => a.species === "DOG").slice(0, 5);

  for (const animal of popularAnimals) {
    const shelterVolunteers = activeVolunteers.filter(v => v.shelterId === animal.shelterId);
    if (shelterVolunteers.length === 0) continue;

    // Add 10-20 extra activities for popular animals
    const extraActivities = 10 + Math.floor(Math.random() * 11);

    for (let i = 0; i < extraActivities; i++) {
      const volunteer = randomItem(shelterVolunteers);
      const activityType = randomItem(["WALK", "PLAY", "TRAINING", "GROOM"] as const);
      const notesArray = activityNotes[activityType as keyof typeof activityNotes] || ["Activity completed."];

      await prisma.activityHistory.create({
        data: {
          volunteerId: volunteer.id,
          shelterId: animal.shelterId,
          animalId: animal.id,
          activityType,
          durationMinutes: 30 + Math.floor(Math.random() * 60),
          notes: randomItem(notesArray),
          performedAt: daysAgo(Math.floor(Math.random() * 90)),
        },
      });
      activityCount++;
    }
  }

  // ============================================
  // ENSURE MOST ANIMALS HAVE ACTIVITY HISTORY
  // ============================================
  console.log("📊 Adding activity history for all animals...");

  // For each animal, ensure at least 2-5 activities from different volunteers
  for (const animal of animals) {
    const shelterVolunteers = activeVolunteers.filter(v => v.shelterId === animal.shelterId);
    if (shelterVolunteers.length === 0) continue;

    // Pick 2-4 unique volunteers
    const numVolunteers = Math.min(shelterVolunteers.length, 2 + Math.floor(Math.random() * 3));
    const selectedVolunteers = randomItems(shelterVolunteers, numVolunteers);

    for (const volunteer of selectedVolunteers) {
      // Each volunteer does 1-3 activities with this animal
      const numActivities = 1 + Math.floor(Math.random() * 3);

      for (let i = 0; i < numActivities; i++) {
        // Pick activity type based on species
        let activityType: typeof activityTypes[number];
        switch (animal.species) {
          case "DOG":
            activityType = randomItem(["WALK", "PLAY", "TRAINING", "GROOM", "FEED"] as const);
            break;
          case "CAT":
            activityType = randomItem(["PLAY", "GROOM", "FEED", "CLEAN"] as const);
            break;
          case "BIRD":
            activityType = randomItem(["FEED", "CLEAN", "PLAY"] as const);
            break;
          case "RABBIT":
          case "MOUSE":
            activityType = randomItem(["FEED", "CLEAN", "PLAY"] as const);
            break;
          case "REPTILE":
            activityType = randomItem(["FEED", "CLEAN"] as const);
            break;
          case "HORSE":
            activityType = randomItem(["WALK", "GROOM", "FEED", "TRAINING"] as const);
            break;
          default:
            activityType = randomItem(["FEED", "CLEAN", "PLAY"] as const);
        }

        const notesArray = activityNotes[activityType as keyof typeof activityNotes] || ["Activity completed."];

        // Spread activities over the past 18 months (540 days)
        const performedAt = daysAgo(Math.floor(Math.random() * 540));

        // 60% chance of having a rating
        const hasRating = Math.random() < 0.6;
        const rating = hasRating ? 6 + Math.floor(Math.random() * 5) : null; // 6-10 rating
        const feedbackOptions = [
          "Great work! The animal responded very well.",
          "Excellent attention to detail.",
          "Very reliable and caring volunteer.",
          "Wonderful interaction with the animal.",
          "Highly recommend this volunteer.",
          "Professional and punctual.",
          "Animals love working with this volunteer!",
          "Exceeded expectations.",
          "Good effort, keep it up!",
          null, // No written feedback
        ];
        const feedback = hasRating && Math.random() < 0.7 ? randomItem(feedbackOptions.filter(f => f !== null) as string[]) : null;

        await prisma.activityHistory.create({
          data: {
            volunteerId: volunteer.id,
            shelterId: animal.shelterId,
            animalId: animal.id,
            activityType,
            durationMinutes: 15 + Math.floor(Math.random() * 75),
            notes: randomItem(notesArray),
            performedAt,
            rating,
            feedback,
            ratedAt: hasRating ? new Date(performedAt.getTime() + 24 * 60 * 60 * 1000) : null, // Rated a day later
          },
        });
        activityCount++;
      }
    }
  }

  // ============================================
  // CREATE VOLUNTEER-FOCUSED ACTIVITIES
  // ============================================
  console.log("📊 Creating volunteer-specific activity patterns...");

  // Ensure each active volunteer has worked with at least 3-5 different animals
  for (const volunteer of activeVolunteers) {
    const shelterAnimals = animals.filter(a => a.shelterId === volunteer.shelterId);
    if (shelterAnimals.length === 0) continue;

    // Select 3-5 animals this volunteer has worked with
    const numAnimals = Math.min(shelterAnimals.length, 3 + Math.floor(Math.random() * 3));
    const selectedAnimals = randomItems(shelterAnimals, numAnimals);

    for (const animal of selectedAnimals) {
      // 1-2 activities per animal
      const numActivities = 1 + Math.floor(Math.random() * 2);

      for (let i = 0; i < numActivities; i++) {
        const activityType = randomItem(activityTypes);
        const notesArray = activityNotes[activityType as keyof typeof activityNotes] || ["Activity completed."];
        const performedAt = daysAgo(Math.floor(Math.random() * 365));

        // 60% chance of having a rating
        const hasRating = Math.random() < 0.6;
        const rating = hasRating ? 6 + Math.floor(Math.random() * 5) : null; // 6-10 rating
        const feedbackOptions = [
          "Great work! The animal responded very well.",
          "Excellent attention to detail.",
          "Very reliable and caring volunteer.",
          "Wonderful interaction with the animal.",
          "Highly recommend this volunteer.",
          "Professional and punctual.",
          "Animals love working with this volunteer!",
          "Exceeded expectations.",
          "Good effort, keep it up!",
        ];
        const feedback = hasRating && Math.random() < 0.7 ? randomItem(feedbackOptions) : null;

        await prisma.activityHistory.create({
          data: {
            volunteerId: volunteer.id,
            shelterId: volunteer.shelterId,
            animalId: animal.id,
            activityType,
            durationMinutes: 20 + Math.floor(Math.random() * 60),
            notes: randomItem(notesArray),
            performedAt,
            rating,
            feedback,
            ratedAt: hasRating ? new Date(performedAt.getTime() + 24 * 60 * 60 * 1000) : null,
          },
        });
        activityCount++;
      }
    }
  }

  // ============================================
  // ENSURE TOP VOLUNTEERS HAVE PAID ERRANDS
  // ============================================
  console.log("💰 Creating paid errands for top activity volunteers...");

  // Get activity count per volunteer
  const volunteerActivityCounts = await prisma.activityHistory.groupBy({
    by: ['volunteerId'],
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
    take: 10,
  });

  // Get paid offers
  const allPaidOffers = await prisma.offer.findMany({
    where: { isPaid: true, hourlyRate: { not: null } },
  });

  // Create paid errands for top 10 volunteers
  for (const { volunteerId, _count } of volunteerActivityCounts) {
    // Check if this volunteer already has paid completed errands
    const existingPaidErrands = await prisma.errand.count({
      where: { volunteerId, isPaid: true, status: "COMPLETED" },
    });

    if (existingPaidErrands > 0) continue; // Already has paid errands

    const volunteer = volunteers.find(v => v.id === volunteerId);
    if (!volunteer) continue;

    // Find paid offers for this volunteer's shelter or any shelter
    let paidOffer = allPaidOffers.find(o => o.shelterId === volunteer.shelterId);
    if (!paidOffer && allPaidOffers.length > 0) {
      paidOffer = randomItem(allPaidOffers);
    }
    if (!paidOffer) continue;

    // Create 3-5 paid completed errands
    const numPaidErrands = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < numPaidErrands; i++) {
      const scheduledDate = daysAgo(Math.floor(Math.random() * 60) + 1);
      const startHour = 8 + Math.floor(Math.random() * 8);
      const duration = Math.floor((paidOffer.estimatedMinutes ?? 120) / 60) || 2;

      await prisma.errand.create({
        data: {
          volunteerId: volunteer.id,
          shelterId: paidOffer.shelterId,
          offerId: paidOffer.id,
          status: "COMPLETED",
          isPaid: true,
          hourlyRate: paidOffer.hourlyRate,
          recurrenceType: "ONCE",
          scheduledDate,
          startTime: `${startHour.toString().padStart(2, "0")}:00`,
          endTime: `${(startHour + duration).toString().padStart(2, "0")}:00`,
          completedAt: scheduledDate,
        },
      });
    }

    console.log(`  💵 Created paid errands for top volunteer (${_count.id} activities)`);
  }

  // ============================================
  // SKILL ATTESTATIONS
  // ============================================
  console.log("🏆 Creating skill attestations based on activity history...");

  let attestationCount = 0;

  // Get all activities grouped by volunteer and type
  const allActivities = await prisma.activityHistory.findMany({
    select: {
      volunteerId: true,
      activityType: true,
    },
  });

  // Group activities by volunteer and skill
  const volunteerSkillCounts: Map<string, Map<string, number>> = new Map();

  for (const activity of allActivities) {
    const skill = activityToSkillMap[activity.activityType.toLowerCase()];
    if (!skill) continue;

    if (!volunteerSkillCounts.has(activity.volunteerId)) {
      volunteerSkillCounts.set(activity.volunteerId, new Map());
    }

    const skillCounts = volunteerSkillCounts.get(activity.volunteerId)!;
    skillCounts.set(skill, (skillCounts.get(skill) || 0) + 1);
  }

  // Create attestations for each volunteer based on their activities
  for (const [volunteerId, skillCounts] of volunteerSkillCounts) {
    const volunteer = volunteers.find(v => v.id === volunteerId);
    if (!volunteer) continue;

    for (const [skill, count] of skillCounts) {
      const threshold = AUTO_VERIFY_THRESHOLDS[skill] || 10;
      const shouldAutoVerify = count >= threshold;

      // For long-term volunteers, some skills may also be shelter-verified
      const isLongTerm = volunteer.notes?.includes("Long-term");
      const isShelterVerified = isLongTerm && Math.random() > 0.6 && !shouldAutoVerify;

      await prisma.skillAttestation.create({
        data: {
          volunteerId,
          skill,
          activityCount: count,
          verified: shouldAutoVerify || isShelterVerified,
          autoVerified: shouldAutoVerify,
          verifiedByShelterId: isShelterVerified ? volunteer.shelterId : null,
          verifiedAt: (shouldAutoVerify || isShelterVerified) ? daysAgo(Math.floor(Math.random() * 30)) : null,
        },
      });
      attestationCount++;

      if (shouldAutoVerify) {
        console.log(`  ✓ Auto-verified ${skill} for volunteer (${count}/${threshold} activities)`);
      }
    }
  }

  // Also add some partially-completed attestations for volunteers working towards goals
  for (const volunteer of activeVolunteers) {
    // Check if volunteer already has attestations for common skills
    const existingSkills = volunteerSkillCounts.get(volunteer.id);
    const missingCommonSkills = ["dog_walking", "feeding", "cleaning", "socialization"].filter(
      skill => !existingSkills?.has(skill)
    );

    // Add 1-2 "in progress" attestations with some activity count
    const progressSkills = randomItems(missingCommonSkills, Math.min(2, missingCommonSkills.length));
    for (const skill of progressSkills) {
      const threshold = AUTO_VERIFY_THRESHOLDS[skill] || 10;
      const partialCount = Math.floor(Math.random() * (threshold - 1)) + 1;

      await prisma.skillAttestation.create({
        data: {
          volunteerId: volunteer.id,
          skill,
          activityCount: partialCount,
          verified: false,
          autoVerified: false,
        },
      });
      attestationCount++;
    }
  }

  console.log(`  📜 Created ${attestationCount} skill attestations`);

  // ============================================
  // SUMMARY
  // ============================================
  // Count animals with requirements
  const animalsWithRequirements = animals.filter(a => (a.minLevel && a.minLevel > 0) || a.requiredSkills);
  const animalsWithHighRequirements = animals.filter(a => a.minLevel && a.minLevel >= 5);

  console.log("\n✅ Seeding complete!\n");
  console.log("Created:");
  console.log(`  🏠 ${shelters.length} shelters (across USA, UK, Canada, Australia)`);
  console.log(`  👤 ${adminUsers.length} admin users`);
  console.log(`  🙋 ${volunteers.length} volunteers (various statuses and grades)`);
  console.log(`  🐕 ${animals.filter(a => a.species === "DOG").length} dogs`);
  console.log(`  🐈 ${animals.filter(a => a.species === "CAT").length} cats`);
  console.log(`  🐦 ${animals.filter(a => a.species === "BIRD").length} birds`);
  console.log(`  🐰 ${animals.filter(a => a.species === "RABBIT").length} rabbits`);
  console.log(`  🐁 ${animals.filter(a => a.species === "MOUSE").length} mice/rodents`);
  console.log(`  🦎 ${animals.filter(a => a.species === "REPTILE").length} reptiles`);
  console.log(`  🐴 ${animals.filter(a => a.species === "HORSE").length} horses`);
  console.log(`  🐾 ${animals.filter(a => a.species === "OTHER").length} other animals`);
  console.log(`  📋 ${offers.length} volunteer offers (with XP multipliers)`);
  console.log(`  📅 ${errands.length} errands`);
  console.log(`  📊 ${activityCount} activity history records`);
  console.log(`  🏆 ${attestationCount} skill attestations`);
  console.log("\nXP & Skill System:");
  console.log(`  • ${animalsWithRequirements.length} animals have level/skill requirements`);
  console.log(`  • ${animalsWithHighRequirements.length} animals require level 5+ (experienced volunteers)`);
  console.log("  • Offers have XP multipliers (0.6x-1.8x) based on difficulty");
  console.log("  • Skill attestations auto-verified based on activity thresholds");
  console.log("\nRealistic scenarios included:");
  console.log("  • All 8 animal species with breed variety");
  console.log("  • Long-term volunteers with extensive history and verified skills");
  console.log("  • Popular animals with many activities");
  console.log("  • Various volunteer statuses (active, pending, inactive, suspended)");
  console.log("  • Long-stay animals waiting for adoption");
  console.log("  • International shelters");
  console.log("  • Completed, cancelled, and no-show errands");
  console.log("  • Every animal has activity history from multiple volunteers");
  console.log("  • Each volunteer has worked with 3-5+ different animals");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
