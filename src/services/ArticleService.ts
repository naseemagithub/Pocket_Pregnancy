/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Article, ArticleCategory } from '../types';

export class ArticleService {
  static CATEGORIES: ArticleCategory[] = [
    { id: 'nutrition', name: 'Nutrition', name_kn: 'ಪೌಷ್ಟಿಕಾಂಶ', icon: '🍎' },
    { id: 'health', name: 'Health', name_kn: 'ಆರೋಗ್ಯ', icon: '🏥' },
    { id: 'baby', name: 'Baby Development', name_kn: 'ಮಗುವಿನ ಬೆಳವಣಿಗೆ', icon: '👶' },
    { id: 'lifestyle', name: 'Lifestyle', name_kn: 'ಜೀವನಶೈಲಿ', icon: '🧘' },
  ];

  static ARTICLES: Article[] = [
    {
      id: '1',
      title: 'Top 10 Superfoods for Pregnancy',
      title_kn: 'ಗರ್ಭಾವಸ್ಥೆಯ ಉತ್ತಮ ಹತ್ತು ಆಹಾರಗಳು',
      category: 'nutrition',
      readTime: '5 min',
      imageUrl: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&q=80&w=400',
      content: 'Eating a variety of nutrient-dense foods is crucial for both you and your baby. Focus on leafy greens, salmon, eggs, and berries...',
      content_kn: 'ನಿಮ್ಮ ಮತ್ತು ನಿಮ್ಮ ಮಗುವಿಗೆ ವಿವಿಧ ಪೌಷ್ಟಿಕಾಂಶದ ಆಹಾರಗಳನ್ನು ಸೇವಿಸುವುದು ಬಹಳ ಮುಖ್ಯ. ಹಸಿರು ಎಲೆಗಳ ತರಕಾರಿಗಳು, ಮೊಟ್ಟೆಗಳು ಮತ್ತು ಬೆರಿಗಳ ಮೇಲೆ ಗಮನ ಹರಿಸಿ...'
    },
    {
      id: '2',
      title: 'Understanding Your First Trimester',
      title_kn: 'ಮೊದಲ ತ್ರೈಮಾಸಿಕದ ತಿಳುವಳಿಕೆ',
      category: 'health',
      readTime: '8 min',
      imageUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=400',
      content: 'The first 12 weeks are a time of rapid change. You might experience fatigue, morning sickness, and emotional shifts...',
      content_kn: 'ಮೊದಲ 12 ವಾರಗಳು ವೇಗದ ಬದಲಾವಣೆಯ ಸಮಯ. ನೀವು ದಣಿವು, ವಾಕರಿಕೆ ಮತ್ತು ಭಾವನಾತ್ಮಕ ಬದಲಾವಣೆಗಳನ್ನು ಅನುಭವಿಸಬಹುದು...'
    },
    {
      id: '3',
      title: 'How Your Baby Hears in the Womb',
      title_kn: 'ಗರ್ಭದಲ್ಲಿ ಮಗು ಹೇಗೆ ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತದೆ',
      category: 'baby',
      readTime: '4 min',
      imageUrl: 'https://images.unsplash.com/photo-1544126592-807daf21565c?auto=format&fit=crop&q=80&w=400',
      content: 'By week 18, your baby starts to hear sounds. By week 24, they can recognize your voice and develop a preference for it...',
      content_kn: '18ನೇ ವಾರದಿಂದ ನಿಮ್ಮ ಮಗು ಶಬ್ದಗಳನ್ನು ಕೇಳಿಸಿಕೊಳ್ಳಲು ಪ್ರಾರಂಭಿಸುತ್ತದೆ. 24ನೇ ವಾರಕ್ಕೆ ಅವರು ನಿಮ್ಮ ಧ್ವನಿಯನ್ನು ಗುರುತಿಸಲು ಸಾಧ್ಯವಾಗುತ್ತದೆ...'
    },
    {
      id: '4',
      title: 'Prenatal Yoga for Beginners',
      title_kn: 'ಆರಂಭಿಕರಿಗಾಗಿ ಪ್ರೆನಾಟಲ್ ಯೋಗ',
      category: 'lifestyle',
      readTime: '6 min',
      imageUrl: 'https://images.unsplash.com/photo-1510894347713-fc3ad6cb0322?auto=format&fit=crop&q=80&w=400',
      content: 'Gentle stretching and breathing exercises can help alleviate back pain and prepare your body for labor...',
      content_kn: 'ಸರಳವಾದ ಸ್ಟ್ರೆಚಿಂಗ್ ಮತ್ತು ಉಸಿರಾಟದ ವ್ಯಾಯಾಮಗಳು ಬೆನ್ನು ನೋವನ್ನು ಕಡಿಮೆ ಮಾಡಲು ಮತ್ತು ಹಡೆತಕ್ಕೆ ದೇಹವನ್ನು ಸಿದ್ಧಪಡಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ...'
    },
    {
      id: '5',
      title: 'The Importance of Folic Acid',
      title_kn: 'ಫೋಲಿಕ್ ಆಸಿಡ್ ನ ಪ್ರಾಮುಖ್ಯತೆ',
      category: 'health',
      readTime: '3 min',
      imageUrl: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=400',
      content: 'Folic acid helps prevent neural tube defects. It is recommended to take a supplement before and during pregnancy...',
      content_kn: 'ಫೋಲಿಕ್ ಆಸಿಡ್ ನರಗಳ ಕೊಳವೆಯ ದೋಷಗಳನ್ನು ತಡೆಗಟ್ಟಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ. ಗರ್ಭಾವಸ್ಥೆಯ ಮೊದಲು ಮತ್ತು ನಂತರ ಪೂರಕಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಲು ಶಿಫಾರಸು ಮಾಡಲಾಗುತ್ತದೆ...'
    },
    {
      id: '6',
      title: 'Preparing for Breastfeeding',
      title_kn: 'ಸ್ತನ್ಯಪಾನಕ್ಕೆ ಸಿದ್ಧತೆ',
      category: 'lifestyle',
      readTime: '10 min',
      imageUrl: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=400',
      content: 'Breastfeeding is a learned skill for both mother and baby. Education early on can help make the transition smoother...',
      content_kn: 'ಸ್ತನ್ಯಪಾನವು ತಾಯಿ ಮತ್ತು ಮಗುವಿಗೆ ಕಲಿತ ಕೌಶಲವಾಗಿದೆ. ಮೊದಲೇ ತಿಳುವಳಿಕೆ ಪಡೆಯುವುದು ಸುಗಮವಾಗಿ ಸಾಗಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ...'
    }
  ];

  static getArticlesByCategory(categoryId: string): Article[] {
    return this.ARTICLES.filter(a => a.category === categoryId);
  }

  static getArticleById(id: string): Article | undefined {
    return this.ARTICLES.find(a => a.id === id);
  }
}
