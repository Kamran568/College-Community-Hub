
import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { UserRole, UserStatus, IdAnalysisResult, ReportEntry } from '../types';
import { analyzeIdCard } from '../services/geminiService';
import { Check, X, Eye, ShieldAlert, Cpu, Flag, Trash2, CheckCircle, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AdminReview: React.FC = () => {
  const { user } = useAuth();
  const { getPendingUsers, updateUserStatusInDb, posts, deletePost, dismissReports, deleteComment, dismissCommentReports } = useData();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'VERIFICATION' | 'REPORTS'>('VERIFICATION');
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<Record<string, IdAnalysisResult>>({});
  
  // Security Check
  if (!user || user.role !== UserRole.ADMIN) {
     return (
       <div className="p-8 text-center text-red-600">
         <ShieldAlert className="w-12 h-12 mx-auto mb-4" />
         <h1 className="text-2xl font-bold">Access Denied</h1>
         <p>You do not have permission to view this page.</p>
         <button onClick={() => navigate('/')} className="mt-4 text-indigo-600 underline">Go Home</button>
       </div>
     );
  }

  const pendingUsers = getPendingUsers();
  const reportedPosts = posts.filter(p => p.reports && p.reports.length > 0);
  
  // Flatten reports from all comments across all posts
  const reportedComments = posts.flatMap(post => 
    post.comments
      .filter(c => c.reports && c.reports.length > 0)
      .map(c => ({ post, comment: c }))
  );

  const handleAIAnalysis = async (userId: string, base64Image: string) => {
    setAnalyzingId(userId);
    const result = await analyzeIdCard(base64Image);
    setAnalysisResult(prev => ({ ...prev, [userId]: result }));
    setAnalyzingId(null);
  };

  const handleReview = (userId: string, approved: boolean) => {
    updateUserStatusInDb(userId, approved ? UserStatus.VERIFIED : UserStatus.REJECTED);
    window.location.reload(); 
  };

  const handleClearReports = (postId: string) => {
    dismissReports(postId);
  };

  const handleDeleteReportedPost = (postId: string) => {
    if (confirm("Permanently delete this post?")) {
      deletePost(postId);
    }
  };

  const handleClearCommentReports = (postId: string, commentId: string) => {
    dismissCommentReports(postId, commentId);
  };

  const handleDeleteReportedComment = (postId: string, commentId: string) => {
    if (confirm("Permanently delete this comment?")) {
      deleteComment(postId, commentId);
    }
  };

  // Helper to count reasons
  const getReasonSummary = (reports: ReportEntry[]) => {
    const counts: Record<string, number> = {};
    reports.forEach(r => {
      counts[r.reason] = (counts[r.reason] || 0) + 1;
    });
    return Object.entries(counts).map(([reason, count]) => `${reason} (${count})`).join(', ');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-8">
        <button
          onClick={() => setActiveTab('VERIFICATION')}
          className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors flex items-center ${
            activeTab === 'VERIFICATION'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Cpu className="w-4 h-4 mr-2" />
          ID Verification
          {pendingUsers.length > 0 && (
            <span className="ml-2 bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full text-xs">
              {pendingUsers.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('REPORTS')}
          className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors flex items-center ${
            activeTab === 'REPORTS'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Flag className="w-4 h-4 mr-2" />
          Reported Content
          {(reportedPosts.length + reportedComments.length) > 0 && (
            <span className="ml-2 bg-red-100 text-red-600 px-2 py-0.5 rounded-full text-xs">
              {reportedPosts.length + reportedComments.length}
            </span>
          )}
        </button>
      </div>

      {/* ID VERIFICATION TAB */}
      {activeTab === 'VERIFICATION' && (
        <>
          {pendingUsers.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-slate-200">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-600 mb-4">
                <Check className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-medium text-slate-900">All caught up!</h3>
              <p className="text-slate-500">No pending ID verification requests.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {pendingUsers.map((pendingUser) => (
                <div key={pendingUser.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col md:flex-row">
                  {/* ID Image Section */}
                  <div className="md:w-1/3 bg-slate-100 p-4 flex items-center justify-center border-b md:border-b-0 md:border-r border-slate-200">
                    {pendingUser.idCardImage ? (
                      <img src={pendingUser.idCardImage} alt="ID Card" className="max-h-64 object-contain rounded shadow-sm" />
                    ) : (
                      <div className="text-slate-400">No Image Uploaded</div>
                    )}
                  </div>

                  {/* Info & Action Section */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-xl font-bold text-slate-900">{pendingUser.username || "No Name"}</h3>
                          <p className="text-slate-500 text-sm">{pendingUser.email}</p>
                          <p className="text-xs text-slate-400 mt-1">ID: {pendingUser.id}</p>
                        </div>
                        <button 
                          onClick={() => pendingUser.idCardImage && handleAIAnalysis(pendingUser.id, pendingUser.idCardImage)}
                          className="flex items-center space-x-2 text-indigo-600 bg-indigo-50 px-3 py-2 rounded-lg text-sm font-medium hover:bg-indigo-100 transition-colors"
                          disabled={analyzingId === pendingUser.id}
                        >
                          <Cpu className="w-4 h-4" />
                          <span>{analyzingId === pendingUser.id ? 'Analyzing...' : 'AI Verify'}</span>
                        </button>
                      </div>

                      {/* AI Results */}
                      {analysisResult[pendingUser.id] && (
                        <div className="mt-4 p-4 bg-slate-50 rounded-lg border border-slate-200 text-sm">
                          <div className="flex justify-between items-center mb-2">
                            <span className="font-semibold text-slate-700">AI Confidence:</span>
                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${analysisResult[pendingUser.id].confidenceScore > 80 ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}`}>
                              {analysisResult[pendingUser.id].confidenceScore}%
                            </span>
                          </div>
                          <p className="text-slate-600 mb-1"><span className="font-medium">Extracted Name:</span> {analysisResult[pendingUser.id].extractedName || "N/A"}</p>
                          <p className="text-slate-600 mb-2"><span className="font-medium">Extracted USN:</span> {analysisResult[pendingUser.id].extractedUsn || "N/A"}</p>
                          <p className="text-slate-500 italic text-xs border-t border-slate-200 pt-2">{analysisResult[pendingUser.id].reasoning}</p>
                        </div>
                      )}
                    </div>

                    <div className="mt-6 flex space-x-3 pt-4 border-t border-slate-100">
                      <button 
                        onClick={() => handleReview(pendingUser.id, true)}
                        className="flex-1 flex items-center justify-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                      >
                        <Check className="w-4 h-4" />
                        <span>Approve</span>
                      </button>
                      <button 
                         onClick={() => handleReview(pendingUser.id, false)}
                        className="flex-1 flex items-center justify-center space-x-2 bg-red-100 hover:bg-red-200 text-red-700 px-4 py-2 rounded-lg font-medium transition-colors"
                      >
                        <X className="w-4 h-4" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* REPORTS TAB */}
      {activeTab === 'REPORTS' && (
        <>
          {reportedPosts.length === 0 && reportedComments.length === 0 ? (
             <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-slate-200">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-600 mb-4">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-medium text-slate-900">Clean Feed!</h3>
              <p className="text-slate-500">There are no flagged posts or comments to review.</p>
            </div>
          ) : (
            <div className="space-y-8">
              
              {/* Reported Posts Section */}
              {reportedPosts.length > 0 && (
                <div>
                  <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                    <Flag className="w-5 h-5 mr-2 text-red-500" />
                    Reported Posts
                  </h2>
                  <div className="space-y-6">
                    {reportedPosts.map(post => (
                      <div key={post.id} className="bg-white rounded-xl shadow-sm border border-red-200 overflow-hidden">
                        <div className="bg-red-50 px-6 py-3 border-b border-red-100 flex justify-between items-center flex-wrap gap-2">
                          <span className="text-red-700 font-bold text-sm">
                            Reasons: {getReasonSummary(post.reports)}
                          </span>
                          <span className="text-xs text-red-600 uppercase font-semibold tracking-wider">Review Needed</span>
                        </div>
                        
                        <div className="p-6">
                          <div className="mb-4">
                            <h3 className="text-lg font-bold text-slate-900">{post.title}</h3>
                            <p className="text-sm text-slate-500 mb-2">Posted by {post.authorName} on {new Date(post.createdAt).toLocaleDateString()}</p>
                            <p className="text-slate-800 bg-slate-50 p-4 rounded-lg border border-slate-100 whitespace-pre-wrap">{post.content}</p>
                          </div>
                          
                          <div className="flex space-x-3 justify-end">
                            <button 
                              onClick={() => handleClearReports(post.id)}
                              className="px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium text-sm"
                            >
                              Keep (Dismiss Reports)
                            </button>
                            <button 
                              onClick={() => handleDeleteReportedPost(post.id)}
                              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium text-sm flex items-center"
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete Post
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Reported Comments Section */}
              {reportedComments.length > 0 && (
                <div className={`${reportedPosts.length > 0 ? 'pt-8 border-t border-slate-200' : ''}`}>
                   <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                    <MessageCircle className="w-5 h-5 mr-2 text-orange-500" />
                    Reported Comments
                  </h2>
                  <div className="space-y-4">
                    {reportedComments.map(({ post, comment }) => (
                      <div key={comment.id} className="bg-white rounded-xl shadow-sm border border-orange-200 overflow-hidden">
                        <div className="bg-orange-50 px-6 py-3 border-b border-orange-100 flex justify-between items-center flex-wrap gap-2">
                          <span className="text-orange-800 font-bold text-sm">
                             Reasons: {getReasonSummary(comment.reports!)}
                          </span>
                          <span className="text-xs text-orange-700">On Post: "{post.title}"</span>
                        </div>
                        
                        <div className="p-6 flex justify-between items-start gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                               <span className="font-semibold text-slate-900 text-sm">{comment.authorName}</span>
                               <span className="text-xs text-slate-400">wrote:</span>
                            </div>
                            <p className="text-slate-800 bg-slate-50 p-3 rounded-lg border border-slate-100">{comment.content}</p>
                          </div>

                          <div className="flex flex-col gap-2">
                             <button 
                              onClick={() => handleDeleteReportedComment(post.id, comment.id)}
                              className="px-3 py-1.5 bg-red-100 text-red-700 hover:bg-red-200 rounded text-xs font-bold flex items-center justify-center"
                            >
                              <Trash2 className="w-3 h-3 mr-1" />
                              Delete
                            </button>
                            <button 
                              onClick={() => handleClearCommentReports(post.id, comment.id)}
                              className="px-3 py-1.5 bg-white border border-slate-300 text-slate-600 hover:bg-slate-50 rounded text-xs font-medium"
                            >
                              Dismiss
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminReview;
