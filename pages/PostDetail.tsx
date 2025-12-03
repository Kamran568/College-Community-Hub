
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import PostCard from '../components/PostCard';
import { ArrowLeft } from 'lucide-react';
import { Post } from '../types';

const PostDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { getPostById } = useData();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | undefined>(undefined);

  useEffect(() => {
    if (id) {
      const foundPost = getPostById(id);
      setPost(foundPost);
    }
  }, [id, getPostById]);

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-slate-500">
        <p className="text-xl mb-4">Post not found</p>
        <button 
          onClick={() => navigate('/')}
          className="text-indigo-600 hover:underline"
        >
          Return Home
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center text-slate-600 hover:text-indigo-600 mb-6 transition-colors"
      >
        <ArrowLeft className="w-5 h-5 mr-1" />
        Back
      </button>

      <PostCard post={post} isDetailView={true} />
    </div>
  );
};

export default PostDetail;
