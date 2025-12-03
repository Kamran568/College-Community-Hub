import React from 'react';
import { useData } from '../context/DataContext';
import PostCard from '../components/PostCard';
import { PostCategory } from '../types';
import { Calendar } from 'lucide-react';

const Events: React.FC = () => {
  const { posts } = useData();
  const eventPosts = posts.filter(p => p.category === PostCategory.EVENT);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
       <div className="flex items-center space-x-3 mb-8 pb-4 border-b border-slate-200">
         <Calendar className="w-8 h-8 text-purple-600" />
         <h1 className="text-2xl font-bold text-slate-900">Upcoming Events</h1>
       </div>

      <div className="space-y-6">
        {eventPosts.map(post => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>

       {eventPosts.length === 0 && (
        <div className="text-center py-12">
          <p className="text-slate-500">No upcoming events scheduled.</p>
        </div>
      )}
    </div>
  );
};

export default Events;