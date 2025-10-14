'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { NewsArticle, NewsCategory } from '@/types';
import { getTopNewsByCategory } from '@/services/newsApi';
import { formatDate } from '@/services/databaseService';
import NewsCard from '@/components/NewsCard';
import CategoryFilter from '@/components/CategoryFilter';
import DatePicker from '@/components/DatePicker';
import { getAuthInstance } from '@/lib/firebase';
import { GoogleAuthProvider, signInWithPopup, signOut as firebaseSignOut, onAuthStateChanged, User } from 'firebase/auth';

const categories: NewsCategory[] = ['general', 'business', 'technology', 'sports', 'health'];

function HomeContent() {
  const [user, setUser] = useState<User | null>(null);
  const [auth, setAuth] = useState<any>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  // Get URL parameters or use defaults
  const urlDate = searchParams.get('date');
  const urlCategory = searchParams.get('category') as NewsCategory;

  const defaultDate = '2025-08-01'; // Default date: 8/1/2025
  const initialDate = urlDate && isValidDate(urlDate) ? urlDate : defaultDate;
  const initialCategory = urlCategory && isValidCategory(urlCategory) ? urlCategory : 'general';

  const [selectedCategory, setSelectedCategory] = useState<NewsCategory>(initialCategory);
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);

  // Function to validate date string
  function isValidDate(dateString: string): boolean {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
  }

  // Function to validate category
  function isValidCategory(category: string): boolean {
    return categories.includes(category as NewsCategory);
  }

  // Update URL with both parameters
  const updateURL = (params: { date?: string; category?: string }) => {
    const newParams = new URLSearchParams(searchParams);

    if (params.date) {
      newParams.set('date', params.date);
    }
    if (params.category) {
      newParams.set('category', params.category);
    }

    router.push(`?${newParams.toString()}`);
  };

  // Handle date change
  const handleDateChange = (newDate: string) => {
    setSelectedDate(newDate);
    updateURL({ date: newDate });
    // Set loading state immediately for better UX
    if (user) {
      setLoading(true);
    }
  };

  // Handle category change
  const handleCategoryChange = (newCategory: NewsCategory) => {
    setSelectedCategory(newCategory);
    updateURL({ category: newCategory });
    // Set loading state immediately for better UX
    if (user) {
      setLoading(true);
    }
  };

  // Initialize Firebase auth
  useEffect(() => {
    async function initAuth() {
      try {
        const authInstance = await getAuthInstance();
        setAuth(authInstance);
      } catch (error) {
        console.error('Failed to initialize Firebase auth:', error);
      }
    }
    initAuth();
  }, []);

  useEffect(() => {
    if (!auth) return;
    
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
    });
    return () => unsubscribe();
  }, [auth]);

  useEffect(() => {
    async function fetchNews() {
      setLoading(true);
      const articles = await getTopNewsByCategory(selectedCategory, searchParams.get('date'));
      setNews(articles);
      setLoading(false);
    }

    // Only fetch news if user is logged in
    if (user) {
      fetchNews();
    } else {
      // Clear news when user is not logged in
      setNews([]);
      setLoading(false);
    }
  }, [selectedCategory, selectedDate, searchParams, user]);

  const handleSignIn = async () => {
    if (!auth) return;
    
    const provider = new GoogleAuthProvider();
    try {
      setLoading(true); // Show loading state during sign in
      await signInWithPopup(auth, provider);
      // Loading state will be managed by the useEffect that watches user changes
    } catch (error) {
      setLoading(false); // Reset loading state on error
      alert('Sign in failed.');
    }
  };

  const handleSignOut = async () => {
    if (!auth) return;
    
    try {
      setLoading(true); // Show loading state during sign out
      await firebaseSignOut(auth);
      // Loading state will be managed by the useEffect that watches user changes
    } catch (error) {
      setLoading(false); // Reset loading state on error
      alert('Sign out failed.');
    }
  };

  return (
    <main className="min-h-screen bg-black text-white py-8">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">Daily Top News</h1>
          <div>
            {!user && (
              <div className="mb-2 text-yellow-400 text-sm text-right">Login required to view news content.</div>
            )}
            {user ? (
              <div className="flex items-center gap-4">
                <span className="text-white">Welcome, {user.displayName || user.email}</span>
                <button
                  onClick={handleSignOut}
                  className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={handleSignIn}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Sign in with Google
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
          <DatePicker
            selectedDate={selectedDate}
            onDateChange={handleDateChange}
          />
          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
          />
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 12 }, (_, index) => (
              <div key={index} className="bg-gray-800 rounded-lg p-6 animate-pulse">
                <div className="h-4 bg-gray-700 rounded mb-3"></div>
                <div className="h-3 bg-gray-700 rounded mb-2"></div>
                <div className="h-3 bg-gray-700 rounded mb-2 w-3/4"></div>
                <div className="h-3 bg-gray-700 rounded mb-4 w-1/2"></div>
                <div className="h-8 bg-gray-700 rounded"></div>
              </div>
            ))}
          </div>
        ) : !user ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <div className="text-yellow-400 text-lg mb-4">
              🔒 Please sign in to view news content
            </div>
            <p className="text-gray-400">
              Use the &quot;Sign in with Google&quot; button above to access the latest news
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {news.map((article, index) => (
              <NewsCard key={index} article={article} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <HomeContent />
    </Suspense>
  );
}
