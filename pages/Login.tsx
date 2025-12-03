
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, GraduationCap, KeyRound, UserPlus, LogIn, Inbox } from 'lucide-react';
import { MOCK_ADMIN } from '../constants';

const Login: React.FC = () => {
  const { checkUserExists, login, sendVerificationCode, verifyAndRegister, lastMockEmail } = useAuth();
  const navigate = useNavigate();

  // Tabs: 'LOGIN' or 'REGISTER'
  const [activeTab, setActiveTab] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  
  // Register Steps: 'CREDENTIALS' or 'VERIFY'
  const [registerStep, setRegisterStep] = useState<'CREDENTIALS' | 'VERIFY'>('CREDENTIALS');

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); 
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Clear state on tab switch
  const switchTab = (tab: 'LOGIN' | 'REGISTER') => {
    setActiveTab(tab);
    setRegisterStep('CREDENTIALS');
    setError('');
    setLoading(false);
  };

  const validateInputs = () => {
    if (!email.includes('@')) return 'Please enter a valid email address.';
    if (password.length < 6) return 'Password must be at least 6 characters.';
    return null;
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const validationError = validateInputs();
    if (validationError) { setError(validationError); return; }

    // Admin Hardcoded Check for Safety
    if (email === MOCK_ADMIN.email && password !== MOCK_ADMIN.password) {
       setError("Invalid admin credentials.");
       return;
    }

    setLoading(true);
    try {
      const success = await login(email, password);
      if (success) {
        navigate('/');
      } else {
        setError('Invalid email or password.');
      }
    } catch (err) {
      setError('An error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const validationError = validateInputs();
    if (validationError) { setError(validationError); return; }

    setLoading(true);
    try {
      const exists = await checkUserExists(email); // Await async DB check
      if (exists) {
        setError('Account already exists. Please Sign In.');
        setLoading(false);
        return;
      }
      
      // Proceed to verification
      await sendVerificationCode(email);
      setRegisterStep('VERIFY');
    } catch (err) {
      setError('Failed to send verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const success = await verifyAndRegister(email, password, code);
      if (success) {
        navigate('/verification');
      } else {
        setError('Invalid verification code.');
      }
    } catch (err) {
      setError('Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center text-indigo-600">
           <GraduationCap size={64} />
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900">
          College Community Hub
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Your campus network for events, resources, and more.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white shadow sm:rounded-lg overflow-hidden border border-slate-200">
          
          {/* Tabs */}
          <div className="flex border-b border-slate-200">
            <button
              onClick={() => switchTab('LOGIN')}
              className={`flex-1 py-4 text-sm font-medium text-center flex items-center justify-center space-x-2 transition-colors ${activeTab === 'LOGIN' ? 'text-indigo-600 bg-indigo-50 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </button>
            <button
              onClick={() => switchTab('REGISTER')}
              className={`flex-1 py-4 text-sm font-medium text-center flex items-center justify-center space-x-2 transition-colors ${activeTab === 'REGISTER' ? 'text-indigo-600 bg-indigo-50 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <UserPlus className="w-4 h-4" />
              <span>Create Account</span>
            </button>
          </div>

          <div className="py-8 px-4 sm:px-10">
            
            {/* LOGIN FORM */}
            {activeTab === 'LOGIN' && (
              <form className="space-y-6" onSubmit={handleLoginSubmit}>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email address</label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-slate-300 rounded-md p-2 border"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-slate-700">Password</label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-slate-300 rounded-md p-2 border"
                    />
                  </div>
                </div>

                {error && (
                  <div className="text-red-600 text-sm bg-red-50 p-2 rounded border border-red-200">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            )}

            {/* REGISTER FORM */}
            {activeTab === 'REGISTER' && (
              <>
                {registerStep === 'CREDENTIALS' ? (
                   <form className="space-y-6" onSubmit={handleRegisterCredentialsSubmit}>
                    <div>
                      <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700">Email address</label>
                      <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Mail className="h-5 w-5 text-slate-400" />
                        </div>
                        <input
                          id="reg-email"
                          name="email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-slate-300 rounded-md p-2 border"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700">Password</label>
                      <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Lock className="h-5 w-5 text-slate-400" />
                        </div>
                        <input
                          id="reg-password"
                          name="password"
                          type="password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-slate-300 rounded-md p-2 border"
                        />
                      </div>
                    </div>

                    {error && (
                      <div className="text-red-600 text-sm bg-red-50 p-2 rounded border border-red-200">
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                    >
                      {loading ? 'Sending Code...' : 'Send Verification Code'}
                      {!loading && <ArrowRight className="ml-2 h-4 w-4 mt-0.5" />}
                    </button>
                  </form>
                ) : (
                  <div className="space-y-6">
                    <div className="text-center mb-4">
                        <div className="inline-flex items-center justify-center p-3 bg-indigo-100 rounded-full text-indigo-600 mb-2">
                            <KeyRound className="w-6 h-6" />
                        </div>
                        <p className="text-sm text-slate-500">
                            Enter the 6-digit code sent to your email.
                        </p>
                    </div>

                    <form onSubmit={handleRegisterVerificationSubmit} className="space-y-6">
                      <div>
                        <label htmlFor="code" className="block text-sm font-medium text-slate-700">Verification Code</label>
                        <div className="mt-1">
                          <input
                            id="code"
                            name="code"
                            type="text"
                            required
                            maxLength={6}
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            className="focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-2xl border-slate-300 rounded-md p-3 text-center tracking-[0.5em] border font-mono"
                            placeholder="000000"
                          />
                        </div>
                      </div>

                      {error && (
                        <div className="text-red-600 text-sm bg-red-50 p-2 rounded border border-red-200">
                          {error}
                        </div>
                      )}

                      <div className="flex space-x-3">
                        <button
                          type="button"
                          onClick={() => setRegisterStep('CREDENTIALS')}
                          className="flex-1 py-2 px-4 border border-slate-300 rounded-md shadow-sm text-sm font-medium text-slate-700 bg-white hover:bg-slate-50"
                        >
                          Back
                        </button>
                        <button
                          type="submit"
                          disabled={loading}
                          className="flex-1 flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
                        >
                          {loading ? 'Verifying...' : 'Verify & Register'}
                        </button>
                      </div>
                    </form>

                    {/* SIMULATED INBOX */}
                    <div className="mt-8 border-t-2 border-slate-100 pt-6">
                      <div className="flex items-center text-slate-500 mb-3 text-xs uppercase tracking-wide font-semibold">
                         <Inbox className="w-4 h-4 mr-2" />
                         Simulated Email Inbox (Check here)
                      </div>
                      
                      {lastMockEmail ? (
                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 animate-pulse">
                          <div className="flex justify-between items-start mb-1">
                             <span className="font-bold text-slate-800 text-sm">{lastMockEmail.subject}</span>
                             <span className="text-xs text-slate-400">Just now</span>
                          </div>
                          <div className="text-xs text-slate-500 mb-2">To: {lastMockEmail.to}</div>
                          <div className="text-sm text-slate-700 font-mono bg-white p-2 rounded border border-slate-100 border-dashed">
                             Code: <span className="font-bold text-indigo-600 select-all">{lastMockEmail.code}</span>
                          </div>
                          <p className="text-xs text-slate-400 mt-2">
                            (This is a simulated email for demo purposes)
                          </p>
                        </div>
                      ) : (
                        <div className="text-center text-slate-400 text-sm py-4 italic border border-slate-100 rounded-lg">
                          Waiting for new messages...
                        </div>
                      )}
                    </div>

                  </div>
                )}
              </>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
