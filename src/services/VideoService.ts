import { Video } from '../types';

export class VideoService {
  static fallbackVideos: Video[] = [
    {
      id: 'v1',
      title: 'Week by Week Pregnancy Guide',
      title_kn: 'ವಾರದಿಂದ ವಾರದ ಗರ್ಭಾವಸ್ಥೆಯ ಮಾರ್ಗದರ್ಶಿ',
      thumbnailUrl: 'https://img.youtube.com/vi/q_GZ00N2Gms/maxresdefault.jpg',
      youtubeId: 'q_GZ00N2Gms',
      duration: '12:45',
      category: 'health'
    },
    {
      id: 'v2',
      title: '15 Minute Prenatal Yoga Flow',
      title_kn: '15 ನಿಮಿಷಗಳ ಪ್ರೆನಾಟಲ್ ಯೋಗ',
      thumbnailUrl: 'https://img.youtube.com/vi/B87FpWtkIKA/maxresdefault.jpg',
      youtubeId: 'B87FpWtkIKA',
      duration: '15:20',
      category: 'lifestyle'
    },
    {
      id: 'v3',
      title: 'Healthy Pregnancy Diet & Nutrition',
      title_kn: 'ಆರೋಗ್ಯಕರ ಗರ್ಭಧಾರಣೆಯ ಆಹಾರ ಮತ್ತು ಪೌಷ್ಟಿಕಾಂಶ',
      thumbnailUrl: 'https://img.youtube.com/vi/0hZk2478VfU/maxresdefault.jpg',
      youtubeId: '0hZk2478VfU',
      duration: '08:30',
      category: 'nutrition'
    },
    {
      id: 'v4',
      title: 'What to Pack in Your Hospital Bag',
      title_kn: 'ನಿಮ್ಮ ಆಸ್ಪತ್ರೆಯ ಬ್ಯಾಗ್‌ನಲ್ಲಿ ಏನನ್ನು ಪ್ಯಾಕ್ ಮಾಡಬೇಕು',
      thumbnailUrl: 'https://img.youtube.com/vi/6E8pY8wG2Y0/maxresdefault.jpg',
      youtubeId: '6E8pY8wG2Y0',
      duration: '10:15',
      category: 'health'
    }
  ];

  static async searchVideos(query: string = 'pregnancy tips', categoryId: string = 'health'): Promise<Video[]> {
    const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;

    if (!apiKey) {
      console.warn('VITE_YOUTUBE_API_KEY not found, using fallback videos');
      return this.fallbackVideos;
    }

    try {
      const response = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=10&q=${encodeURIComponent(query)}&type=video&key=${apiKey}`
      );
      
      if (!response.ok) {
        throw new Error('YouTube API request failed');
      }

      const data = await response.json();
      
      return data.items.map((item: any) => ({
        id: item.id.videoId,
        title: item.snippet.title,
        thumbnailUrl: item.snippet.thumbnails.high.url,
        youtubeId: item.id.videoId,
        duration: '--:--', 
        category: categoryId
      }));
    } catch (error) {
      console.error('Error fetching videos from YouTube:', error);
      return this.fallbackVideos;
    }
  }

  static getVideosByCategory(category: string): Video[] {
    return this.fallbackVideos.filter(v => v.category === category);
  }
}
