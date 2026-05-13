/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BabyStats } from '../types';

export class WeeklyContentService {
  private static DATA: Record<number, BabyStats> = {
    1: {
      week: 1,
      sizeComparison: "Vanilla Bean",
      length: "2 mm",
      weight: "< 1 g",
      description: "Your body is getting ready for a miracle. The uterine lining is thickening to support a new life."
    },
    4: {
      week: 4,
      sizeComparison: "Poppy Seed",
      length: "2 mm",
      weight: "< 1 g",
      description: "The embryo is splitting into two parts: one becoming the placenta, and the other your baby."
    },
    6: {
      week: 6,
      sizeComparison: "Sweet Pea",
      length: "5 mm",
      weight: "< 1 g",
      description: "The heart is starting to beat! It's twice as fast as yours. Facial features are beginning to form."
    },
    8: {
      week: 8,
      sizeComparison: "Raspberry",
      length: "1.6 cm",
      weight: "1 g",
      description: "Baby is moving their tiny limbs! Fingers and toes are forming, but they're still webbed."
    },
    10: {
      week: 10,
      sizeComparison: "Prune",
      length: "3.1 cm",
      weight: "4 g",
      description: "The 'fetal period' begins. Organs like the brain, lungs, and liver are starting to function."
    },
    12: {
      week: 12,
      sizeComparison: "Lime",
      length: "5.4 cm",
      weight: "14 g",
      description: "Your baby's reflexes are developing! They can now open and close their tiny fists.",
      description_kn: "ಮಗುವಿನ ಪ್ರತಿವರ್ತನಗಳು (Reflexes) ವಿಕಸಿಸುತ್ತಿವೆ! ಅವರು ಈಗ ತಮ್ಮ ಪುಟ್ಟ ಮುಷ್ಟಿಗಳನ್ನು ತೆರೆಯಬಹುದು ಮತ್ತು ಮುಚ್ಚಬಹುದು.",
      tip: "You might be feeling more energetic as you enter the second trimester soon.",
      tip_kn: "ನೀವು ಶೀಘ್ರದಲ್ಲೇ ಎರಡನೇ ತ್ರೈಮಾಸಿಕಕ್ಕೆ ಕಾಲಿಡುತ್ತಿರುವಿರಿ, ಈಗ ಹೆಚ್ಚು ಉತ್ಸಾಹದಿಂದ ಇರುತ್ತೀರಿ."
    },
    14: {
      week: 14,
      sizeComparison: "Lemon",
      length: "8.7 cm",
      weight: "43 g",
      description: "Facial muscles are getting a workout as your baby practices squinting and frowning.",
      tip: "It's a good time to start practicing your pelvic floor exercises (Kegels)."
    },
    16: {
      week: 16,
      sizeComparison: "Avocado",
      length: "11.6 cm",
      weight: "100 g",
      description: "Baby's eyes are starting to work and can sense light from outside your tummy.",
      description_kn: "ಮಗುವಿನ ಕಣ್ಣುಗಳು ಕೆಲಸ ಮಾಡಲು ಪ್ರಾರಂಭಿಸುತ್ತಿವೆ ಮತ್ತು ನಿಮ್ಮ ಹೊಟ್ಟೆಯ ಹೊರಗಿನ ಬೆಳಕನ್ನು ಗ್ರಹಿಸಬಲ್ಲವು.",
      tip: "Sleeping on your side starts to become more important now for blood flow.",
      tip_kn: "ರಕ್ತದ ಹರಿವಿಗಾಗಿ ಈಗ ನೀವು ಮಗ್ಗುಲಾಗಿ ಮಲಗುವುದು ಹೆಚ್ಚು ಮುಖ್ಯವಾಗುತ್ತದೆ.",
      milestone: "Baby can now make sucking motions with their mouth."
    },
    18: {
      week: 18,
      sizeComparison: "Bell Pepper",
      length: "14.2 cm",
      weight: "190 g",
      description: "Your baby can hear you! They might be startled by loud noises or comforted by your voice."
    },
    20: {
      week: 20,
      sizeComparison: "Banana",
      length: "25.6 cm",
      weight: "300 g",
      description: "You're halfway! Baby is swallowing amniotic fluid to practice for their first feeding.",
      description_kn: "ನೀವು ಅರ್ಧ ಹಾದಿಯನ್ನು ತಲುಪಿದ್ದೀರಿ! ನಿಮ್ಮ ಮಗು ಈಗ ವರ್ನಿಕ್ಸ್ ಎಂಬ ಮೇಣದಂತಹ ಹೊದಿಕೆಯಿಂದ ಮುಚ್ಚಲ್ಪಟ್ಟಿದೆ.",
      tip: "If you're feeling active, try some prenatal yoga or walking to help with back pain.",
      tip_kn: "ನೀವು ಸಕ್ರಿಯರಾಗಿದ್ದರೆ, ಬೆನ್ನು ನೋವಿಗೆ ಸಹಾಯ ಮಾಡಲು ಕೆಲವು ಪ್ರೆನಾಟಲ್ ಯೋಗ ಅಥವಾ ವಾಕಿಂಗ್ ಮಾಡಲು ಪ್ರಯತ್ನಿಸಿ.",
      milestone: "You're at the halfway mark! Baby is covered in vernix to protect their skin."
    },
    22: {
      week: 22,
      sizeComparison: "Papaya",
      length: "27.8 cm",
      weight: "430 g",
      description: "Baby looks like a miniature newborn! Their lips and eyebrows are now clearly visible.",
      tip: "Stretch marks might appear now. Keep your skin hydrated with a gentle oil or lotion."
    },
    24: {
      week: 24,
      sizeComparison: "Ear of Corn",
      length: "30 cm",
      weight: "600 g",
      description: "Baby's skin is still translucent but they're starting to gain fat to keep warm.",
      description_kn: "ಮಗುವಿನ ಶ್ವಾಸಕೋಶಗಳು ಸರ್ಫ್ಯಾಕ್ಟಂಟ್ ಅನ್ನು ಅಭಿವೃದ್ಧಿಪಡಿಸುತ್ತಿವೆ, ಇದು ಹುಟ್ಟಿದ ನಂತರ ಉಸಿರಾಡಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.",
      milestone: "Baby's inner ear is fully developed, meaning they can tell if they're upside down!"
    },
    26: {
      week: 26,
      sizeComparison: "Zucchini",
      length: "35.6 cm",
      weight: "760 g",
      description: "The eyes are opening! Baby is starting to blink and has developed a regular sleep cycle."
    },
    28: {
      week: 28,
      sizeComparison: "Eggplant",
      length: "37.6 cm",
      weight: "1000 g",
      description: "The brain is developing billions of neurons. Baby is dreaming in their sleep now.",
      description_kn: "ಮೂರನೇ ತ್ರೈಮಾಸಿಕ ಪ್ರಾರಂಭವಾಗಿದೆ! ಮಗು ಕಣ್ಣುಗಳನ್ನು ಮಿಟುಕಿಸಬಹುದು ಮತ್ತು ಶಿರದ ಮೇಲೆ ಕೂದಲು ಇರಬಹುದು.",
      milestone: "The third trimester begins! Baby is now opening and closing their eyes."
    },
    30: {
      week: 30,
      sizeComparison: "Cabbage",
      length: "39.9 cm",
      weight: "1300 g",
      description: "Baby is quite active! You might feel strong kicks, rolls, and even the occasional hiccup.",
      milestone: "Baby's eyes can now distinguish between light and dark."
    },
    31: {
      week: 31,
      sizeComparison: "Coconut",
      length: "41.1 cm",
      weight: "1500 g",
      description: "Baby's brain is processing information, tracking light, and perceiving signals from all five senses.",
      milestone: "All five senses are now fully developed."
    },
    32: {
      week: 32,
      sizeComparison: "Squash",
      length: "42.4 cm",
      weight: "1700 g",
      description: "Baby is practicing 'practice breaths' and their bones are fully formed but still soft.",
      milestone: "Baby is practicing breathing by inhaling amniotic fluid."
    },
    33: {
      week: 33,
      sizeComparison: "Pineapple",
      length: "43.7 cm",
      weight: "1900 g",
      description: "Baby's immune system is being bolstered as you pass your antibodies to them.",
      milestone: "Baby's immune system is developing rapidly."
    },
    34: {
      week: 34,
      sizeComparison: "Cantaloupe",
      length: "45 cm",
      weight: "2100 g",
      description: "The central nervous system and lungs are maturing. Baby is getting ready for the big day.",
      milestone: "Lungs are almost fully developed and ready for birth."
    },
    36: {
      week: 36,
      sizeComparison: "Romaine Lettuce",
      length: "47.4 cm",
      weight: "2600 g",
      description: "Baby is taking up most of the space! They are likely in a head-down position now.",
      description_kn: "ಮಗು ಹೆಚ್ಚಿನ ಜಾಗವನ್ನು ತೆಗೆದುಕೊಳ್ಳುತ್ತಿದೆ! ಅವರು ಈಗ ತಲೆ ಕೆಳಗಿನ ಸ್ಥಿತಿಯಲ್ಲಿರುವ ಸಾಧ್ಯತೆಯಿದೆ.",
      tip: "Pack your hospital bag if you haven't already. Better to be prepared!",
      tip_kn: "ನೀವು ಇನ್ನೂ ಮಾಡದಿದ್ದರೆ ನಿಮ್ಮ ಆಸ್ಪತ್ರೆ ಬ್ಯಾಗ್ ಅನ್ನು ಇಂದೇ ಪ್ಯಾಕ್ ಮಾಡಿ."
    },
    38: {
      week: 38,
      sizeComparison: "Watermelon",
      length: "49.8 cm",
      weight: "3100 g",
      description: "Baby is considered 'full term' soon. They are busy building up fat and practicing swallowing.",
      tip: "Rest as much as you can. Your body is doing incredible work right now.",
      milestone: "Baby is now considered full-term and could arrive at any moment!"
    },
    40: {
      week: 40,
      sizeComparison: "Pumpkin",
      length: "51 cm",
      weight: "3400 g",
      description: "You've finished your marathon! Baby is ready to meet you. Any moment now!",
      description_kn: "ನಿಮ್ಮ ಮ್ಯಾರಥಾನ್ ಮುಗಿದಿದೆ! ಮಗು ನಿಮ್ಮನ್ನು ಭೇಟಿ ಮಾಡಲು ಸಿದ್ಧವಾಗಿದೆ. ಯಾವುದೇ ಕ್ಷಣದಲ್ಲಿ!",
      tip: "Trust your body and your baby. You're going to be an amazing mom!",
      tip_kn: "ನಿಮ್ಮ ದೇಹ ಮತ್ತು ನಿಮ್ಮ ಮಗುವಿನ ಮೇಲೆ ನಂಬಿಕೆ ಇಡಿ. ನೀವು ಅದ್ಭುತ ಅಮ್ಮನಾಗುವಿರಿ!"
    }
  };

  static getStats(week: number, language: 'en' | 'kn' = 'en'): BabyStats {
    const weeks = Object.keys(this.DATA).map(Number).sort((a, b) => a - b);
    let bestWeek = weeks[0];
    for (const w of weeks) {
      if (w <= week) bestWeek = w;
      else break;
    }
    const stats = this.DATA[bestWeek];
    
    if (language === 'kn' && stats.description_kn) {
      return {
        ...stats,
        description: stats.description_kn,
        tip: stats.tip_kn || stats.tip
      };
    }
    return stats;
  }
}
