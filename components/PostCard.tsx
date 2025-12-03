
import React, { useState, useRef, useEffect } from 'react';
import { Post, PostCategory, Comment, UserRole, ReportReason } from '../types';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useNavigate } from 'react-router-dom';
import { ThumbsUp, ThumbsDown, MessageCircle, Calendar, DollarSign, Send, MoreVertical, Trash2, Flag, Share2, Trash, Paperclip, X, AlertTriangle } from 'lucide-react';

interface PostCardProps {
  post: Post;
  isDetailView?: boolean;
}

const PostCard: React.FC<PostCardProps> = ({ post, isDetailView = false }) => {
  const { user } = useAuth();
  const { toggleLike, addComment, deletePost, reportPost, reportComment, deleteComment } = useData();
  const navigate = useNavigate();
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(isDetailView);
  const [showMenu, setShowMenu] = useState(false);
  const [commentMedia, setCommentMedia] = useState<{ url: string, type: 'image' | 'video' } | null>(null);
  
  // Report Modal State
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>(ReportReason.SPAM);
  const [reportTarget, setReportTarget] = useState<{ type: 'POST' | 'COMMENT', id: string } | null>(null);

  const menuRef = useRef<HTMLDivElement>(null);

  const isLiked = user ? post.likes.includes(user.id) : false;
  const isDisliked = user ? post.dislikes.includes(user.id) : false;
  const isAdmin = user?.role === UserRole.ADMIN;
  const isAuthor = user?.id === post.authorId;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCardClick = (e: React.MouseEvent) => {
    if (isDetailView) return;
    // Don't navigate if clicking on interactive elements
    if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('input') || (e.target as HTMLElement).closest('a')) {
      return;
    }
    navigate(`/post/${post.id}`);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!commentText.trim() && !commentMedia) || !user) return;

    const newComment: Comment = {
      id: `c-${Date.now()}`,
      authorId: user.id,
      authorName: user.username || 'Anonymous',
      content: commentText,
      createdAt: Date.now(),
      mediaUrl: commentMedia?.url,
      mediaType: commentMedia?.type,
      reports: []
    };
    addComment(post.id, newComment);
    setCommentText('');
    setCommentMedia(null);
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 2 * 1024 * 1024) {
        alert("File size too large. Max 2MB allowed.");
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const type = file.type.startsWith('video') ? 'video' : 'image';
        setCommentMedia({ url: event.target?.result as string, type });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeletePost = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this post?')) {
      deletePost(post.id);
      if (isDetailView) navigate('/');
    }
  };

  const openReportModal = (type: 'POST' | 'COMMENT', id: string) => {
    setReportTarget({ type, id });
    setReportReason(ReportReason.SPAM);
    setIsReportModalOpen(true);
    setShowMenu(false);
  };

  const submitReport = () => {
    if (user && reportTarget) {
      if (reportTarget.type === 'POST') {
        reportPost(post.id, user.id, reportReason);
      } else {
        reportComment(post.id, reportTarget.id, user.id, reportReason);
      }
      alert('Report submitted successfully.');
      setIsReportModalOpen(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(`${window.location.origin}/#/post/${post.id}`);
    alert('Link copied to clipboard!');
    setShowMenu(false);
  };

  const handleDeleteComment = (commentId: string) => {
    if (confirm('Delete this comment?')) {
      deleteComment(post.id, commentId);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const getCategoryColor = (cat: PostCategory) => {
    switch (cat) {
      case PostCategory.MARKETPLACE: return 'bg-green-100 text-green-700';
      case PostCategory.EVENT: return 'bg-purple-100 text-purple-700';
      case PostCategory.QUESTION: return 'bg-amber-100 text-amber-700';
      case PostCategory.INTERNSHIP: return 'bg-blue-100 text-blue-700';
      case PostCategory.STUDY_GROUP: return 'bg-pink-100 text-pink-700';
      case PostCategory.LOST_FOUND: return 'bg-orange-100 text-orange-700';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  return (
    <>
      <div 
        onClick={handleCardClick}
        className={`bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6 transition-all relative ${!isDetailView ? 'hover:shadow-md cursor-pointer' : ''}`}
      >
        {/* Header */}
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img 
              src={post.authorAvatar || `https://ui-avatars.com/api/?name=${post.authorName}&background=random`} 
              alt="Avatar" 
              className="w-10 h-10 rounded-full bg-slate-100 object-cover"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">{post.authorName}</p>
              <div className="flex items-center space-x-2 text-xs text-slate-500">
                <span>{formatDate(post.createdAt)}</span>
                <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium uppercase tracking-wide ${getCategoryColor(post.category)}`}>
                  {post.category.replace('_', ' ')}
                </span>
              </div>
            </div>
          </div>

          {/* More Options Menu */}
          <div className="relative" ref={menuRef} onClick={e => e.stopPropagation()}>
            <button 
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <MoreVertical className="w-5 h-5" />
            </button>
            
            {showMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-slate-100 z-10 py-1">
                <button 
                  onClick={handleShare}
                  className="flex items-center w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share
                </button>
                
                <button 
                  onClick={() => openReportModal('POST', post.id)}
                  className="flex items-center w-full px-4 py-2 text-sm text-orange-600 hover:bg-orange-50"
                >
                  <Flag className="w-4 h-4 mr-2" />
                  Report
                </button>

                {(isAdmin || isAuthor) && (
                  <button 
                    onClick={handleDeletePost}
                    className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="px-4 pb-2">
          <h3 className="text-lg font-bold text-slate-900 mb-2">{post.title}</h3>
          <p className="text-slate-700 whitespace-pre-wrap">{post.content}</p>
          
          {/* Category Specific Details */}
          {post.category === PostCategory.MARKETPLACE && (
            <div className="mt-3 flex items-center text-green-700 font-bold text-lg">
              <DollarSign className="w-5 h-5 mr-1" />
              {post.price}
            </div>
          )}
          
          {post.category === PostCategory.EVENT && post.eventDate && (
             <div className="mt-3 inline-flex items-center px-3 py-1.5 rounded-lg bg-purple-50 text-purple-700 font-medium">
               <Calendar className="w-4 h-4 mr-2" />
               Event Date: {post.eventDate}
             </div>
          )}

          {/* Media Rendering */}
          {(post.mediaUrl || (post as any).imageUrl) && (
            <div className="mt-4 rounded-lg overflow-hidden border border-slate-100 bg-slate-50">
               {post.mediaType === 'video' ? (
                  <video controls className="w-full h-auto max-h-[500px] mx-auto">
                    <source src={post.mediaUrl} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
               ) : (
                 <img 
                  src={post.mediaUrl || (post as any).imageUrl} 
                  alt="Post attachment" 
                  className="w-full h-auto object-contain max-h-[500px]" 
                 />
               )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <div className="flex space-x-4">
            <button 
              onClick={(e) => { e.stopPropagation(); user && toggleLike(post.id, user.id, true); }}
              className={`flex items-center space-x-1.5 text-sm font-medium transition-colors ${isLiked ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <ThumbsUp className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
              <span>{post.likes.length}</span>
            </button>
            
            <button 
              onClick={(e) => { e.stopPropagation(); user && toggleLike(post.id, user.id, false); }}
              className={`flex items-center space-x-1.5 text-sm font-medium transition-colors ${isDisliked ? 'text-red-500' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <ThumbsDown className={`w-5 h-5 ${isDisliked ? 'fill-current' : ''}`} />
              <span>{post.dislikes.length}</span>
            </button>
            
            <button 
              onClick={(e) => { e.stopPropagation(); setShowComments(!showComments); }}
              className="flex items-center space-x-1.5 text-sm font-medium text-slate-500 hover:text-slate-700 transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              <span>{post.comments.length}</span>
            </button>
          </div>
        </div>

        {/* Comments Section */}
        {showComments && (
          <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 cursor-default" onClick={e => e.stopPropagation()}>
            <div className="space-y-4 mb-4">
              {post.comments.length === 0 ? (
                 <p className="text-center text-sm text-slate-400 py-2">No comments yet. Be the first!</p>
              ) : (
                post.comments.map(comment => (
                  <div key={comment.id} className="flex space-x-3 group">
                     <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">
                       {comment.authorName.charAt(0)}
                     </div>
                     <div className="flex-1 bg-white p-3 rounded-lg shadow-sm border border-slate-100 relative">
                       <div className="flex justify-between items-start">
                          <p className="text-xs font-semibold text-slate-800 mb-1">{comment.authorName}</p>
                          <div className="flex items-center space-x-2">
                             {/* Comment Actions */}
                             <button
                                onClick={() => openReportModal('COMMENT', comment.id)}
                                className="text-slate-300 hover:text-orange-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                title="Report comment"
                             >
                               <Flag className="w-3 h-3" />
                             </button>
                             {isAdmin && (
                                <button 
                                  onClick={() => handleDeleteComment(comment.id)}
                                  className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                  title="Delete comment"
                                >
                                  <Trash className="w-3 h-3" />
                                </button>
                             )}
                          </div>
                       </div>
                       <p className="text-sm text-slate-600 whitespace-pre-wrap">{comment.content}</p>
                       {comment.mediaUrl && (
                          <div className="mt-2 rounded overflow-hidden">
                            {comment.mediaType === 'video' ? (
                              <video controls className="max-h-48 w-full rounded">
                                <source src={comment.mediaUrl} />
                              </video>
                            ) : (
                              <img src={comment.mediaUrl} alt="Comment attachment" className="max-h-48 w-auto rounded object-contain" />
                            )}
                          </div>
                       )}
                     </div>
                  </div>
                ))
              )}
            </div>
            
            <form onSubmit={handleCommentSubmit} className="space-y-2">
              {commentMedia && (
                <div className="relative inline-block">
                  {commentMedia.type === 'video' ? (
                    <div className="w-20 h-20 bg-slate-900 flex items-center justify-center text-white rounded text-xs">Video</div>
                  ) : (
                    <img src={commentMedia.url} alt="Preview" className="w-20 h-20 object-cover rounded border border-slate-300" />
                  )}
                  <button 
                    type="button" 
                    onClick={() => setCommentMedia(null)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 shadow"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
              
              <div className="flex gap-2">
                <div className="relative flex-1">
                   <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write a comment..."
                    className="w-full px-4 py-2 rounded-full border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm pr-10"
                  />
                  <label className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600">
                    <Paperclip className="w-4 h-4" />
                    <input type="file" accept="image/*,video/*" className="hidden" onChange={handleMediaUpload} />
                  </label>
                </div>
                
                <button 
                  type="submit"
                  disabled={!commentText.trim() && !commentMedia}
                  className="p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 transition-colors flex-shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* REPORT MODAL */}
      {isReportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsReportModalOpen(false)}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div className="flex items-center text-orange-600">
                <AlertTriangle className="w-5 h-5 mr-2" />
                <h3 className="font-bold">Report Content</h3>
              </div>
              <button onClick={() => setIsReportModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6">
              <p className="text-sm text-slate-600 mb-4">
                Please select a reason for reporting this {reportTarget?.type.toLowerCase()}.
              </p>
              
              <div className="space-y-3">
                {Object.values(ReportReason).map((reason) => (
                  <label key={reason} className="flex items-center p-3 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors">
                    <input 
                      type="radio" 
                      name="reportReason" 
                      value={reason} 
                      checked={reportReason === reason}
                      onChange={() => setReportReason(reason)}
                      className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-slate-300"
                    />
                    <span className="ml-3 text-sm font-medium text-slate-700">{reason}</span>
                  </label>
                ))}
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button 
                  onClick={() => setIsReportModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-md text-slate-700 text-sm font-medium hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button 
                  onClick={submitReport}
                  className="px-4 py-2 bg-orange-600 text-white rounded-md text-sm font-medium hover:bg-orange-700"
                >
                  Submit Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PostCard;
