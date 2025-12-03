
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserStatus } from '../types';
import { Shield, Upload, Clock, CheckCircle, AlertTriangle, LogOut, XCircle } from 'lucide-react';

const Verification: React.FC = () => {
  const { user, updateUser, logout } = useAuth();
  const [idFile, setIdFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  if (!user) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setIdFile(e.target.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!idFile) return;
    setIsUploading(true);

    // Simulate upload delay and processing
    await new Promise(resolve => setTimeout(resolve, 1500));

    const reader = new FileReader();
    reader.readAsDataURL(idFile);
    reader.onload = () => {
      const base64 = reader.result as string;
      updateUser({
        ...user,
        status: UserStatus.IN_REVIEW,
        idCardImage: base64
      });
      setIsUploading(false);
      setIdFile(null);
    };
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-indigo-600 px-8 py-6 text-center">
            <Shield className="w-12 h-12 text-white mx-auto mb-2 opacity-90" />
            <h1 className="text-2xl font-bold text-white">Identity Verification</h1>
            <p className="text-indigo-100 text-sm mt-1">
                To maintain a safe community, we require all students to verify their College ID.
            </p>
        </div>

        <div className="p-8">
            {/* Case: REJECTED */}
            {user.status === UserStatus.REJECTED && (
                <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
                    <XCircle className="w-5 h-5 text-red-600 mt-0.5 mr-3 flex-shrink-0" />
                    <div>
                        <h3 className="text-sm font-bold text-red-800">Verification Rejected</h3>
                        <p className="text-xs text-red-700 mt-1">
                            Your previous submission was not approved. Please upload a clearer image of your valid student ID.
                        </p>
                    </div>
                </div>
            )}

            {/* Case: PENDING or REJECTED (Show Upload Form) */}
            {(user.status === UserStatus.PENDING || user.status === UserStatus.REJECTED) && (
                <div>
                    <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors mb-6">
                        <input 
                            type="file" 
                            accept="image/*" 
                            id="id-upload" 
                            className="hidden" 
                            onChange={handleFileChange}
                        />
                        <label htmlFor="id-upload" className="cursor-pointer flex flex-col items-center">
                            {idFile ? (
                                <div className="relative">
                                    <img 
                                        src={URL.createObjectURL(idFile)} 
                                        alt="ID Preview" 
                                        className="h-40 object-contain rounded-md shadow-sm mb-4" 
                                    />
                                    <p className="text-sm font-medium text-slate-700">{idFile.name}</p>
                                    <p className="text-xs text-indigo-600 mt-1">Click to change</p>
                                </div>
                            ) : (
                                <>
                                    <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
                                        <Upload className="w-8 h-8 text-indigo-600" />
                                    </div>
                                    <span className="text-lg font-medium text-slate-900">Upload ID Card</span>
                                    <span className="text-sm text-slate-500 mt-2">JPG, PNG or WEBP (Max 5MB)</span>
                                </>
                            )}
                        </label>
                    </div>

                    <button
                        onClick={handleSubmit}
                        disabled={!idFile || isUploading}
                        className="w-full py-3 bg-indigo-600 text-white rounded-lg font-bold shadow-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                        {isUploading ? 'Uploading...' : 'Submit for Review'}
                    </button>
                </div>
            )}

            {/* Case: IN_REVIEW */}
            {user.status === UserStatus.IN_REVIEW && (
                <div className="text-center py-8">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-50 rounded-full mb-6 animate-pulse">
                        <Clock className="w-10 h-10 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">Under Review</h3>
                    <p className="text-slate-600 mb-6">
                        Thanks for submitting your ID! Our admins are currently reviewing your details. 
                        This usually takes less than 24 hours.
                    </p>
                    <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-500 border border-slate-100">
                        Please check back later or wait for an email notification.
                    </div>
                </div>
            )}
            
            {/* Footer */}
            <div className="mt-8 pt-6 border-t border-slate-100 flex justify-center">
                <button 
                    onClick={logout} 
                    className="flex items-center text-slate-400 hover:text-red-500 transition-colors text-sm font-medium"
                >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Verification;
