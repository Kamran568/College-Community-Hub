import React from 'react';
import { useData } from '../context/DataContext';
import PostCard from '../components/PostCard';
import { PostCategory } from '../types';
import { ShoppingBag } from 'lucide-react';

const Marketplace: React.FC = () => {
  const { posts } = useData();
  const marketPosts = posts.filter(p => p.category === PostCategory.MARKETPLACE);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center p-3 bg-green-100 rounded-full text-green-700 mb-4">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900">Student Marketplace</h1>
        <p className="mt-2 text-slate-600">Buy and sell textbooks, electronics, and dorm essentials securely.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {marketPosts.map(post => (
          <div key={post.id}>
             <PostCard post={post} />
          </div>
        ))}
      </div>
      
      {marketPosts.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg border border-slate-200 border-dashed">
          <p className="text-slate-500">No items listed for sale yet. Be the first!</p>
        </div>
      )}
    </div>
  );
};

export default Marketplace;