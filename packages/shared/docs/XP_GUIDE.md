# AniLink XP & Progression System Guide

## Overview

The AniLink volunteer platform uses an Experience Points (XP) system to track volunteer progression, unlock capabilities, and gamify the volunteering experience. This guide explains how XP is calculated, what it means, and how shelters should configure XP rewards.

---

## How XP Works

### XP Formula

```
XP Earned = Duration (minutes) × Activity Type Multiplier × Offer XP Multiplier
```

**Example:**
- 60-minute dog walk (1.0x multiplier)
- Standard offer (1.0x multiplier)
- **XP Earned: 60 × 1.0 × 1.0 = 60 XP**

---

## Activity Type Multipliers

Different activities have different XP multipliers based on difficulty, skill requirements, and physical/mental demands:

| Activity Type | Multiplier | Reason |
|--------------|-----------|---------|
| **Medical** | 1.5x | Requires training, careful attention, and responsibility |
| **Transport** | 1.4x | Logistics, driving, animal handling in transit |
| **Groom** | 1.3x | Requires skill, patience, and animal handling expertise |
| **Training** | 1.3x | Requires knowledge of animal behavior and teaching skills |
| **Clean** | 1.2x | Physical labor, time-intensive, less glamorous |
| **Walk** | 1.0x | Standard baseline activity, most common |
| **Other** | 1.0x | Default for miscellaneous activities |
| **Play/Socialize** | 0.9x | Important but lower skill requirement |
| **Feed** | 0.8x | Basic care, quicker to complete |
| **Photo** | 0.7x | Creative but less physically demanding |

---

## Offer XP Multipliers

Shelters can configure each offer with an XP multiplier (0.5x - 2.0x) to reflect:

### Recommended Multiplier Ranges:

#### **0.5x - 0.8x: Simple/Routine Tasks**
- Administrative tasks (data entry, filing)
- Basic cleaning (already gets 1.2x base)
- Quick feeding rounds

**Example:** Data entry for 2 hours
- 120 minutes × 1.0x (OTHER) × 0.6x (simple admin) = **72 XP**

#### **0.9x - 1.2x: Standard Activities**
- Regular dog walks
- Cat socialization
- Standard grooming sessions
- Basic training assistance

**Example:** Standard dog walk for 1 hour
- 60 minutes × 1.0x (WALK) × 1.0x (standard) = **60 XP**

#### **1.3x - 1.5x: Specialized/Challenging Tasks**
- Working with difficult/reactive animals
- Specialized grooming (matted fur, special needs)
- Behavior modification training
- Long-distance transport
- Event coordination

**Example:** Reactive dog training for 1 hour
- 60 minutes × 1.3x (TRAINING) × 1.4x (reactive) = **109 XP**

#### **1.6x - 2.0x: Expert/High-Risk Tasks**
- Medical assistance with complex procedures
- Emergency transport
- Working with aggressive animals
- Specialized certifications required
- High-stress situations

**Example:** Emergency medical care for 90 minutes
- 90 minutes × 1.5x (MEDICAL) × 1.8x (emergency) = **243 XP**

---

## Level Progression

Volunteers progress through 20 levels with unique titles:

| Level | XP Required | Title | Estimated Time* |
|-------|------------|-------|----------------|
| 0 | 0 | Newcomer | Starting point |
| 1 | 100 | Helper | ~1 week |
| 2 | 300 | Caretaker | ~2-3 weeks |
| 3 | 600 | Caretaker | ~1 month |
| 4 | 1,000 | Caretaker | ~6-8 weeks |
| 5 | 1,500 | Guardian | ~2-3 months |
| 6 | 2,200 | Guardian | ~3-4 months |
| 7 | 3,000 | Guardian | ~4-5 months |
| 8 | 4,000 | Guardian | ~5-7 months |
| 9 | 5,200 | Guardian | ~6-9 months |
| 10 | 6,600 | Protector | ~8-12 months |
| 11 | 8,200 | Protector | ~10-14 months |
| 12 | 10,000 | Protector | ~12-18 months |
| 13 | 12,000 | Champion | ~14-20 months |
| 14 | 14,500 | Champion | ~18-24 months |
| 15 | 17,500 | Hero | ~2+ years |
| 16 | 21,000 | Hero | ~2.5+ years |
| 17 | 25,000 | Legend | ~3+ years |
| 18 | 30,000 | Legend | ~3.5+ years |
| 19 | 36,000 | Master | ~4+ years |

*Based on ~2-3 hours/week of volunteering at standard activities (1.0x multipliers)

---

## Skill Attestations

### Auto-Verification

Volunteers automatically earn skills after completing a threshold number of activities:

| Skill | Required Activities | Example Path |
|-------|-------------------|--------------|
| **Feeding** | 3 | 3 feeding sessions |
| **Cleaning** | 3 | 3 cleaning shifts |
| **Dog Walking** | 5 | 5 dog walks |
| **Cat Care** | 5 | 5 cat socialization/care sessions |
| **Transport** | 5 | 5 transport errands |
| **Photography** | 5 | 5 photo sessions |
| **Socialization** | 5 | 5 play/socialization activities |
| **Small Animal Care** | 8 | 8 rabbit/mouse/reptile care sessions |
| **Bird Care** | 8 | 8 bird care activities |
| **Training** | 10 | 10 training sessions |
| **Grooming** | 10 | 10 grooming sessions |
| **Medical Assistance** | 15 | 15 medical care activities |

### Shelter Verification

Shelters can manually verify skills at any time, overriding the auto-verification requirements. This is useful for:
- Volunteers with prior experience
- Volunteers who completed training/certification
- Recognizing exceptional performance

---

## Animal Requirements

### Setting Minimum Levels

Shelters can require volunteers to reach certain levels before working with specific animals:

#### **Level 0-2: Beginner-Friendly**
- Friendly, well-socialized animals
- Low-maintenance care
- Minimal special needs

**Example:** Friendly cat, calm senior dog, young rabbit

#### **Level 3-6: Intermediate**
- Animals with some special needs
- Basic behavior challenges
- Requires some experience

**Example:** Shy cat, energetic young dog, animal recovering from injury

#### **Level 7-10: Experienced**
- Behavioral issues (fear, anxiety)
- Medical needs requiring monitoring
- Large/strong animals

**Example:** Anxious dog, FIV+ cat, horse

#### **Level 11+: Expert Only**
- Severe behavioral issues (aggression, reactivity)
- Complex medical needs
- High-risk situations

**Example:** Reactive dog, aggressive cat, animal with severe trauma

### Setting Required Skills

Combine skills to ensure volunteers are qualified:

**Examples:**

- **Reactive Dog:** `["dog_walking", "training", "medical_assistance"]` + Level 8+
- **Special Needs Cat:** `["cat_care", "medical_assistance"]` + Level 5+
- **Transport-Only:** `["transport"]` + Level 3+
- **Senior Dog:** `["dog_walking", "medical_assistance"]` + Level 4+

---

## Recommended XP Guidelines by Activity

### Quick Reference Table

| Activity Description | Duration | Activity Type | Offer Multiplier | Total XP |
|---------------------|----------|---------------|------------------|----------|
| Basic feeding round | 30 min | FEED (0.8x) | 1.0x | 24 XP |
| Standard dog walk | 60 min | WALK (1.0x) | 1.0x | 60 XP |
| Cat playtime | 45 min | PLAY (0.9x) | 1.0x | 40 XP |
| Kennel cleaning | 120 min | CLEAN (1.2x) | 1.0x | 144 XP |
| Basic grooming | 45 min | GROOM (1.3x) | 1.0x | 58 XP |
| Professional grooming assist | 120 min | GROOM (1.3x) | 1.5x | 234 XP |
| Puppy training class | 60 min | TRAINING (1.3x) | 1.2x | 93 XP |
| Reactive dog training | 60 min | TRAINING (1.3x) | 1.5x | 117 XP |
| Vet transport | 120 min | TRANSPORT (1.4x) | 1.0x | 168 XP |
| Emergency transport | 120 min | TRANSPORT (1.4x) | 1.6x | 268 XP |
| Medication administration | 30 min | MEDICAL (1.5x) | 1.0x | 45 XP |
| Complex medical care | 90 min | MEDICAL (1.5x) | 1.5x | 202 XP |
| Adoption event photos | 120 min | PHOTO (0.7x) | 1.0x | 84 XP |
| Admin/data entry | 120 min | OTHER (1.0x) | 0.6x | 72 XP |

---

## Best Practices for Shelters

### 1. **Start Conservative**
- Begin with 1.0x multiplier for new activities
- Adjust based on volunteer feedback and completion rates

### 2. **Reward Difficulty, Not Just Time**
- Consider skill requirements, stress level, and responsibility
- Emergency/urgent tasks deserve higher multipliers

### 3. **Balance Paid vs Unpaid**
- Paid activities can have lower multipliers (volunteers are compensated)
- Unpaid activities should have fair XP rewards for motivation

### 4. **Set Realistic Requirements**
- Don't lock out beginners from all animals
- Reserve high requirements (Level 10+) for truly challenging animals
- Consider "in-progress" volunteers who are close to thresholds

### 5. **Recognize Specialization**
- Use higher multipliers for specialized skills (grooming, training, medical)
- Auto-verification thresholds are calibrated—trust the system

### 6. **Communicate Clearly**
- Show volunteers their progress toward skills
- Display XP earned per activity
- Explain why certain animals require higher levels

---

## Common Questions

### Q: Should I use high multipliers for everything?
**A:** No. Reserve high multipliers (1.5x+) for truly challenging/specialized work. Inflation devalues progression.

### Q: Can I change multipliers after creating an offer?
**A:** Yes, but it only affects future errands. Past XP earned remains unchanged.

### Q: What if a volunteer is experienced but new to our shelter?
**A:** Use shelter verification to manually verify their skills based on references/credentials.

### Q: How do I encourage volunteers to try different activities?
**A:** Use slightly higher multipliers (1.1x-1.2x) for underutilized activities.

### Q: Should paid activities have different XP?
**A:** Yes, consider 0.8x-1.0x for paid work since volunteers receive monetary compensation.

---

## Examples in Practice

### Scenario 1: New Volunteer Journey

**Week 1-2:**
- 2x feeding sessions (30 min each) = 48 XP
- 1x dog walk (60 min) = 60 XP
- 1x cat play (45 min) = 40 XP
- **Total: 148 XP → Level 1 (Helper)**

**Month 1-2:**
- Continues 2-3 activities/week
- Earns feeding & dog walking skills
- **Total: ~500 XP → Level 3 (Caretaker)**

**Month 3-6:**
- Takes on grooming and training
- Works toward Level 5 (Guardian)
- **Total: ~1,500 XP → Level 5**

### Scenario 2: Specialized Medical Volunteer

**Experienced volunteer with medical background:**
- Shelter verifies "medical_assistance" skill immediately
- Can help with high-level animals (Level 5+ required)
- Each 90-minute medical session earns 135-200+ XP (depending on complexity)
- Rapid progression due to high-value specialized work

---

## Summary

- **XP = Duration × Activity Multiplier × Offer Multiplier**
- **Activity multipliers reflect inherent difficulty (0.7x - 1.5x)**
- **Offer multipliers reflect specific task complexity (0.5x - 2.0x)**
- **Levels provide progression milestones (0-19)**
- **Skills auto-verify after consistent performance**
- **Shelters set requirements to ensure volunteer readiness**

Use this system to motivate volunteers, ensure safety, and recognize dedication!
