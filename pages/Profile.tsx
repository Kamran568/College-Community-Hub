
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserRole, UserStatus } from '../types';
import { CheckCircle, Clock, XCircle, AlertTriangle, Github, Linkedin, Globe, BookOpen, Calendar as CalendarIcon, IdCard } from 'lucide-react';

const Profile: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  
  // Profile State
  const [username, setUsername] = useState(user?.username || '');
  const [usn, setUsn] = useState(user?.usn || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [major, setMajor] = useState(user?.major || '');
  const [year, setYear] = useState(user?.year || '');
  const [linkedin, setLinkedin] = useState(user?.socialLinks?.linkedin || '');
  const [github, setGithub] = useState(user?.socialLinks?.github || '');
  const [website, setWebsite] = useState(user?.socialLinks?.website || '');

  if (!user) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({ 
      ...user, 
      username, 
      usn,
      avatarUrl, 
      bio, 
      major, 
      year,
      socialLinks: { linkedin, github, website }
    });
    setIsEditing(false);
  };

  const StatusBadge = () => {
    switch(user.status) {
      case UserStatus.VERIFIED:
        return <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800"><CheckCircle className="w-4 h-4 mr-1"/> Verified Student</span>;
      case UserStatus.IN_REVIEW:
        return <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800"><Clock className="w-4 h-4 mr-1"/> Under Review</span>;
      case UserStatus.REJECTED:
        return <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800"><XCircle className="w-4 h-4 mr-1"/> Verification Rejected</span>;
      default:
        return <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-slate-100 text-slate-800"><AlertTriangle className="w-4 h-4 mr-1"/> Unverified</span>;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Profile Header */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-8">
        <div className="h-40 bg-gradient-to-r from-indigo-500 to-purple-600"></div>
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row items-start">
            <div className="-mt-16 sm:mr-6">
               <img src={user.avatarUrl} alt="Avatar" className="w-32 h-32 rounded-full border-4 border-white bg-slate-200 object-cover shadow-sm" />
            </div>
            
            <div className="mt-4 sm:mt-2 flex-1 w-full">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
                <div>
                   <h1 className="text-2xl font-bold text-slate-900">{user.username}</h1>
                   <p className="text-slate-500 text-sm mb-2">{user.email}</p>
                   <StatusBadge />
                </div>
                {!isEditing && (
                  <button onClick={() => setIsEditing(true)} className="mt-4 sm:mt-0 px-4 py-2 bg-white border border-slate-300 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50">
                    Edit Profile
                  </button>
                )}
              </div>
              
              {!isEditing && (
                <>
                  <p className="text-slate-700 mb-4">{user.bio || "No bio added yet."}</p>
                  <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                    {user.major && (
                      <div className="flex items-center">
                        <BookOpen className="w-4 h-4 mr-1.5 text-slate-400" />
                        {user.major}
                      </div>
                    )}
                    {user.year && (
                      <div className="flex items-center">
                        <CalendarIcon className="w-4 h-4 mr-1.5 text-slate-400" />
                        {user.year}
                      </div>
                    )}
                    {user.usn && (
                      <div className="flex items-center">
                        <IdCard className="w-4 h-4 mr-1.5 text-slate-400" />
                        <span className="uppercase tracking-wider font-medium">{user.usn}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex space-x-4 mt-4 pt-4 border-t border-slate-100">
                     {user.socialLinks?.github && (
                       <a href={user.socialLinks.github} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-slate-900"><Github className="w-5 h-5"/></a>
                     )}
                     {user.socialLinks?.linkedin && (
                       <a href={user.socialLinks.linkedin} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-blue-700"><Linkedin className="w-5 h-5"/></a>
                     )}
                     {user.socialLinks?.website && (
                       <a href={user.socialLinks.website} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-indigo-600"><Globe className="w-5 h-5"/></a>
                     )}
                  </div>
                </>
              )}
            </div>
          </div>
          
          {isEditing && (
            <form onSubmit={handleSaveProfile} className="mt-6 space-y-6 border-t border-slate-100 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Display Name</label>
                  <input 
                    type="text" 
                    value={username} 
                    onChange={e => setUsername(e.target.value)}
                    className="mt-1 block w-full rounded-md border-slate-300 shadow-sm border p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Avatar URL</label>
                  <input 
                    type="text" 
                    value={avatarUrl} 
                    onChange={e => setAvatarUrl(e.target.value)}
                    className="mt-1 block w-full rounded-md border-slate-300 shadow-sm border p-2"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700">Bio</label>
                  <textarea 
                    rows={3}
                    value={bio} 
                    onChange={e => setBio(e.target.value)}
                    className="mt-1 block w-full rounded-md border-slate-300 shadow-sm border p-2"
                    placeholder="Tell us about yourself..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Major / Department</label>
                  <input 
                    type="text" 
                    value={major} 
                    onChange={e => setMajor(e.target.value)}
                    className="mt-1 block w-full rounded-md border-slate-300 shadow-sm border p-2"
                    placeholder="e.g. Computer Science"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Year / Role</label>
                  <select 
                    value={year} 
                    onChange={e => setYear(e.target.value)}
                    className="mt-1 block w-full rounded-md border-slate-300 shadow-sm border p-2"
                  >
                    <option value="">Select Year</option>
                    <option value="Freshman">Freshman</option>
                    <option value="Sophomore">Sophomore</option>
                    <option value="Junior">Junior</option>
                    <option value="Senior">Senior</option>
                    <option value="Graduate">Graduate Student</option>
                    <option value="Alumni">Alumni</option>
                    <option value="Faculty">Faculty</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">USN / Student ID</label>
                  <input 
                    type="text" 
                    value={usn} 
                    onChange={e => setUsn(e.target.value)}
                    className="mt-1 block w-full rounded-md border-slate-300 shadow-sm border p-2 uppercase"
                    placeholder="Enter University Seat Number"
                  />
                </div>
              </div>
              
              <div className="border-t border-slate-100 pt-4">
                <h3 className="text-sm font-medium text-slate-900 mb-4">Social Links</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-500">GitHub URL</label>
                    <input type="text" value={github} onChange={e => setGithub(e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm border p-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500">LinkedIn URL</label>
                    <input type="text" value={linkedin} onChange={e => setLinkedin(e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm border p-2 text-sm" />
                  </div>
                   <div>
                    <label className="block text-xs font-medium text-slate-500">Personal Website</label>
                    <input type="text" value={website} onChange={e => setWebsite(e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm border p-2 text-sm" />
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-md text-sm font-medium hover:bg-slate-50">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700">Save Profile</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
    