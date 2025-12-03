
import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import PostCard from '../components/PostCard';
import { PostCategory, Post } from '../types';
import { useAuth } from '../context/AuthContext';
import { Plus, X, Sparkles, Image as ImageIcon, Video as VideoIcon, Trash } from 'lucide-react';
import { improvePostContent } from '../services/geminiService';

const Dashboard: React.FC = () => {
  const { posts, addPost } = useData();
  const { user } = useAuth();
  const [filter, setFilter] = useState<PostCategory | 'ALL'>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // New Post State
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState<PostCategory>(PostCategory.GENERAL);
  const [newPrice, setNewPrice] = useState<string>('');
  const [newEventDate, setNewEventDate] = useState<string>('');
  const [media, setMedia] = useState<{ url: string, type: 'image' | 'video' } | null>(null);
  const [isImproving, setIsImproving] = useState(false);

  const filteredPosts = filter === 'ALL' 
    ? posts 
    : posts.filter(p => p.category === filter);

  const handleImproveContent = async () => {
    if (!newContent) return;
    setIsImproving(true);
    const improved = await improvePostContent(newContent);
    setNewContent(improved);
    setIsImproving(false);
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 2 * 1024 * 1024) { // 2MB Limit
        alert("File size too large. Please upload files smaller than 2MB.");
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (event) => {
        setMedia({ url: event.target?.result as string, type });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newTitle || !newContent) return;

    const post: Post = {
      id: `post-${Date.now()}`,
      authorId: user.id,
      authorName: user.username || 'Anonymous',
      authorAvatar: user.avatarUrl,
      category: newCategory,
      title: newTitle,
      content: newContent,
      price: newCategory === PostCategory.MARKETPLACE ? parseFloat(newPrice) : undefined,
      eventDate: newCategory === PostCategory.EVENT ? newEventDate : undefined,
      mediaUrl: media?.url,
      mediaType: media?.type,
      likes: [],
      dislikes: [],
      reports: [],
      comments: [],
      createdAt: Date.now()
    };

    addPost(post);
    setIsModalOpen(false);
    // Reset Form
    setNewTitle('');
    setNewContent('');
    setNewCategory(PostCategory.GENERAL);
    setNewPrice('');
    setNewEventDate('');
    setMedia(null);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Filters */}
      <div className="flex space-x-2 overflow-x-auto pb-4 no-scrollbar mb-6">
        {['ALL', ...Object.values(PostCategory)].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat as any)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors
              ${filter === cat 
                ? 'bg-indigo-600 text-white' 
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
          >
            {cat.charAt(0) + cat.slice(1).toLowerCase().replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Feed */}
      <div className="space-y-6">
        {filteredPosts.map(post => (
          <PostCard key={post.id} post={post} />
        ))}
        {filteredPosts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-500">No posts found in this category.</p>
          </div>
        )}
      </div>

      {/* Floating Action Button */}
      <button
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-indigo-700 transition-colors z-40 focus:outline-none focus:ring-4 focus:ring-indigo-300"
      >
        <Plus className="w-8 h-8" />
      </button>

      {/* New Post Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 sticky top-0 z-10">
              <h3 className="text-lg font-bold text-slate-800">Create Post</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmitPost} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                <select 
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as PostCategory)}
                  className="w-full border-slate-300 rounded-md border p-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  {Object.values(PostCategory).map(c => (
                    <option key={c} value={c}>{c.replace('_', ' ')}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                <input 
                  type="text" 
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full border-slate-300 rounded-md border p-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="What's on your mind?"
                />
              </div>
              
              {/* Category Specific Fields */}
              {newCategory === PostCategory.MARKETPLACE && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Price ($)</label>
                  <input 
                    type="number" 
                    required
                    min="0"
                    step="0.01"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full border-slate-300 rounded-md border p-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="0.00"
                  />
                </div>
              )}

              {newCategory === PostCategory.EVENT && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Event Date</label>
                  <input 
                    type="date" 
                    required
                    value={newEventDate}
                    onChange={(e) => setNewEventDate(e.target.value)}
                    className="w-full border-slate-300 rounded-md border p-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              )}

              <div>
                 <div className="flex justify-between items-center mb-1">
                    <label className="block text-sm font-medium text-slate-700">Content</label>
                    <button 
                      type="button"
                      onClick={handleImproveContent}
                      disabled={isImproving || !newContent}
                      className="text-xs flex items-center text-indigo-600 hover:text-indigo-800 font-medium"
                    >
                      <Sparkles className="w-3 h-3 mr-1" />
                      {isImproving ? "Refining..." : "Refine with AI"}
                    </button>
                 </div>
                <textarea 
                  required
                  rows={4}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  className="w-full border-slate-300 rounded-md border p-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Share details..."
                />
              </div>

              {/* Media Upload */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Attachments</label>
                
                {!media ? (
                  <div className="flex space-x-4">
                    <label className="flex items-center justify-center px-4 py-2 border border-slate-300 rounded-md shadow-sm text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 cursor-pointer">
                      <ImageIcon className="w-4 h-4 mr-2" />
                      Add Image
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleMediaUpload(e, 'image')} />
                    </label>
                    <label className="flex items-center justify-center px-4 py-2 border border-slate-300 rounded-md shadow-sm text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 cursor-pointer">
                      <VideoIcon className="w-4 h-4 mr-2" />
                      Add Video
                      <input type="file" accept="video/*" className="hidden" onChange={(e) => handleMediaUpload(e, 'video')} />
                    </label>
                  </div>
                ) : (
                  <div className="relative inline-block border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                     {media.type === 'image' ? (
                       <img src={media.url} alt="Preview" className="h-32 w-auto object-contain" />
                     ) : (
                       <video src={media.url} className="h-32 w-auto" controls />
                     )}
                     <button 
                      type="button"
                      onClick={() => setMedia(null)}
                      className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 shadow hover:bg-red-700"
                     >
                       <Trash className="w-3 h-3" />
                     </button>
                  </div>
                )}
              </div>

              <button 
                type="submit"
                className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md font-medium hover:bg-indigo-700 transition-colors"
              >
                Post
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
