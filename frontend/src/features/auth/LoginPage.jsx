import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ROLES } from '../../utils/constants';
import { 
  UtensilsCrossed, 
  Eye, 
  EyeOff, 
  Lock, 
  Mail, 
  ShieldCheck, 
  ChefHat, 
  ConciergeBell, 
  Users, 
  UserCheck,
  User,
  Phone,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  ChevronDown
} from 'lucide-react';

export const LoginPage = ({ initialSignUp = false }) => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Search query redirect
  const queryParams = new URLSearchParams(location.search);
  const redirectPath = queryParams.get('redirect');

  // Mode state: false = Login, true = Sign Up / Create Account
  const isRegisterRoute = location.pathname === '/register' || queryParams.get('tab') === 'signup';
  const [isSignUp, setIsSignUp] = useState(initialSignUp || isRegisterRoute);

  useEffect(() => {
    if (initialSignUp || isRegisterRoute) {
      setIsSignUp(true);
    }
  }, [initialSignUp, isRegisterRoute]);

  // Login form state
  const [email, setEmail] = useState('admin');
  const [password, setPassword] = useState('••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Sign Up form state (matching reference image)
  const [signUpData, setSignUpData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: ''
  });
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [showSignUpConfirmPassword, setShowSignUpConfirmPassword] = useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Manual Login Handler
  const handleManualLogin = (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please provide both email/username and password.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      let role = ROLES.CUSTOMER;
      const lower = email.toLowerCase();
      if (lower.includes('admin')) role = ROLES.ADMIN;
      else if (lower.includes('manager')) role = ROLES.MANAGER;
      else if (lower.includes('kitchen')) role = ROLES.KITCHEN;
      else if (lower.includes('reception')) role = ROLES.RECEPTIONIST;
      else if (lower.includes('waiter')) role = ROLES.WAITER;

      login(role, { email, role, name: email.split('@')[0] });
      setLoading(false);
      redirectToRole(role);
    }, 500);
  };

  // Quick Role Button Login
  const handleQuickRoleLogin = (role) => {
    setLoading(true);
    setTimeout(() => {
      login(role);
      setLoading(false);
      redirectToRole(role);
    }, 400);
  };

  // Sign Up Handler
  const handleSignUpSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!signUpData.fullName.trim()) {
      setError('Full Name is required.');
      return;
    }
    if (!signUpData.email.trim() || !/\S+@\S+\.\S+/.test(signUpData.email)) {
      setError('A valid email address is required.');
      return;
    }
    if (!signUpData.phone.trim()) {
      setError('Mobile Number is required.');
      return;
    }
    if (!signUpData.password || signUpData.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (signUpData.password !== signUpData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const selectedRole = signUpData.role || ROLES.CUSTOMER;
      login(selectedRole, {
        name: signUpData.fullName,
        email: signUpData.email,
        phone: signUpData.phone,
        role: selectedRole,
        memberSince: 'Nov 2026'
      });
      setLoading(false);
      redirectToRole(selectedRole);
    }, 500);
  };

  const redirectToRole = (role) => {
    // If a redirectPath was present in URL query
    if (redirectPath) {
      if (role === ROLES.CUSTOMER) {
        navigate(redirectPath);
        return;
      }
      if (role === ROLES.ADMIN) {
        if (redirectPath.startsWith('/admin')) {
          navigate(redirectPath);
          return;
        }
        navigate('/admin');
        return;
      }
      if (role === ROLES.MANAGER) {
        if (redirectPath.startsWith('/manager')) {
          navigate(redirectPath);
          return;
        }
        navigate('/manager');
        return;
      }
      if (role === ROLES.RECEPTIONIST) {
        if (redirectPath.startsWith('/receptionist')) {
          navigate(redirectPath);
          return;
        }
        navigate('/receptionist');
        return;
      }
      if (role === ROLES.KITCHEN) {
        if (redirectPath.startsWith('/kitchen')) {
          navigate(redirectPath);
          return;
        }
        navigate('/kitchen');
        return;
      }
      if (role === ROLES.WAITER) {
        if (redirectPath.startsWith('/waiter')) {
          navigate(redirectPath);
          return;
        }
        navigate('/waiter');
        return;
      }
    }

    switch (role) {
      case ROLES.ADMIN:
        navigate('/admin');
        break;
      case ROLES.MANAGER:
        navigate('/manager');
        break;
      case ROLES.KITCHEN:
        navigate('/kitchen');
        break;
      case ROLES.RECEPTIONIST:
        navigate('/receptionist');
        break;
      case ROLES.WAITER:
        navigate('/waiter');
        break;
      case ROLES.CUSTOMER:
      default:
        navigate('/');
        break;
    }
  };

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden overscroll-y-none flex flex-col sm:flex-row items-center justify-start sm:justify-center px-4 pt-4 pb-6 sm:p-6 bg-[#FAF7F2] font-hanken">
      
      {/* Background Image (Fixed & locked inside viewport) */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none">
        <img
          src="/login-bg-culinary.jpg"
          alt="Aura Dining culinary ambience"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/5" />
      </div>

      {/* Desktop Top Left Decorative Curved Maroon Header with Gold Border (sm+ only) */}
      <div className="hidden sm:block fixed top-0 left-0 w-80 h-38 z-10 pointer-events-none select-none">
        <svg
          viewBox="0 0 380 180"
          className="w-full h-full drop-shadow-md"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M 0,0 L 320,0 C 270,75 180,135 0,160 Z"
            fill="#671628"
          />
          <path
            d="M 320,0 C 270,75 180,135 0,160"
            stroke="#C8A66B"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Desktop Back to Website Pill Button (sm+ only, unchanged) */}
      <Link
        to="/"
        className="hidden sm:inline-flex fixed top-5 left-5 z-20 items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-white/45 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-xs transition-colors shadow-xs cursor-pointer hover:scale-105 active:scale-95"
      >
        <ArrowLeft className="w-3.5 h-3.5 text-white" />
        <span>Back to Website</span>
      </Link>

      {/* Mobile Top Action Bar (Cleanly aligned above card, never overlapped behind card) */}
      <div className="sm:hidden relative z-10 w-full max-w-[430px] flex items-center justify-between mb-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#C8A66B]/60 bg-[#671628] text-white text-xs font-semibold shadow-sm active:opacity-90"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-white" />
          <span>Back to Website</span>
        </Link>
      </div>

      {/* Main Authentication Card */}
      <div className="relative z-10 max-w-[430px] w-full bg-[#FFFDFB] rounded-[24px] sm:rounded-[30px] shadow-[0_20px_50px_rgba(0,0,0,0.18)] border border-[#EFE5DC] px-5 py-5 sm:px-8 sm:py-7 sm:my-auto">
        
        {/* Top Circular Maroon Logo with White Crossed Utensils */}
        <div className="text-center">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#671628] text-white flex items-center justify-center mx-auto shadow-md shadow-[#671628]/25 shrink-0">
            <UtensilsCrossed className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>

          <h2 className="font-serif text-lg sm:text-[22px] font-semibold text-[#671628] tracking-wide mt-2 sm:mt-2.5">
            Aura Dining
          </h2>

          <h1 className="font-serif text-[26px] sm:text-[32px] font-bold text-[#1F1A1B] leading-tight mt-0.5">
            {isSignUp ? 'Create Account' : 'Login'}
          </h1>

          <p className="text-[11.5px] sm:text-xs text-[#796B6E] mt-0.5 font-sans">
            {isSignUp 
              ? 'Join us and enjoy a delightful dining experience' 
              : 'Access your reservation account or portal dashboard'}
          </p>

          {/* Decorative Divider: Line with center maroon dot (Matching Reference Image) */}
          <div className="flex items-center justify-center my-2.5 sm:my-3 w-36 mx-auto">
            <div className="h-px bg-[#EADBCC] flex-1" />
            <div className="w-1.5 h-1.5 rounded-full bg-[#671628] mx-2 shrink-0" />
            <div className="h-px bg-[#EADBCC] flex-1" />
          </div>
        </div>

        {error && (
          <div className="p-2 rounded-xl bg-[#873C50]/10 border border-[#873C50]/30 text-xs text-[#671628] font-semibold text-center mb-2">
            {error}
          </div>
        )}

        {/* -------------------- VIEW 1: LOGIN CARD -------------------- */}
        {!isSignUp ? (
          <div className="animate-in fade-in duration-150">
            {/* Notice Alert Banner */}
            <div className="mb-2.5 px-3 py-1.5 bg-[#FEECEC] border border-[#FCD6D6] rounded-xl flex items-center justify-center gap-1.5 text-center">
              <Lock className="w-3.5 h-3.5 text-[#671628] shrink-0" />
              <span className="text-[11px] font-semibold text-[#671628]">
                Please log in to your Customer account to reserve a table.
              </span>
            </div>

            {/* One-Click Portal Testing Access Divider */}
            <div className="relative flex items-center justify-center my-2.5">
              <div className="grow border-t border-[#EADBCC]" />
              <span className="px-2.5 text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-[#671628] font-sans">
                One-Click Portal Testing Access
              </span>
              <div className="grow border-t border-[#EADBCC]" />
            </div>

            {/* 6 Role Buttons (3 columns x 2 rows) */}
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => handleQuickRoleLogin(ROLES.CUSTOMER)}
                className="min-w-0 px-2 py-1.5 rounded-xl bg-white hover:bg-[#FAF0EB] text-[#2D2224] hover:text-[#671628] border border-[#EADBCC] font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-2xs sm:hover:scale-105 cursor-pointer group"
              >
                <UserCheck className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                <span className="truncate">Customer</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickRoleLogin(ROLES.ADMIN)}
                className="min-w-0 px-2 py-1.5 rounded-xl bg-white hover:bg-[#FAF0EB] text-[#2D2224] hover:text-[#671628] border border-[#EADBCC] font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-2xs sm:hover:scale-105 cursor-pointer group"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                <span className="truncate">Admin</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickRoleLogin(ROLES.MANAGER)}
                className="min-w-0 px-2 py-1.5 rounded-xl bg-white hover:bg-[#FAF0EB] text-[#2D2224] hover:text-[#671628] border border-[#EADBCC] font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-2xs sm:hover:scale-105 cursor-pointer group"
              >
                <Briefcase className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                <span className="truncate">Manager</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickRoleLogin(ROLES.KITCHEN)}
                className="min-w-0 px-2 py-1.5 rounded-xl bg-white hover:bg-[#FAF0EB] text-[#2D2224] hover:text-[#671628] border border-[#EADBCC] font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-2xs sm:hover:scale-105 cursor-pointer group"
              >
                <ChefHat className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                <span className="truncate">Kitchen</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickRoleLogin(ROLES.RECEPTIONIST)}
                className="min-w-0 px-2 py-1.5 rounded-xl bg-white hover:bg-[#FAF0EB] text-[#2D2224] hover:text-[#671628] border border-[#EADBCC] font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-2xs sm:hover:scale-105 cursor-pointer group"
              >
                <ConciergeBell className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                <span className="truncate">Reception</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickRoleLogin(ROLES.WAITER)}
                className="min-w-0 px-2 py-1.5 rounded-xl bg-white hover:bg-[#FAF0EB] text-[#2D2224] hover:text-[#671628] border border-[#EADBCC] font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-2xs sm:hover:scale-105 cursor-pointer group"
              >
                <Users className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                <span className="truncate">Waiter</span>
              </button>
            </div>

            {/* Or Credentials Divider */}
            <div className="relative flex items-center justify-center my-2.5">
              <div className="grow border-t border-[#EADBCC]" />
              <span className="px-2.5 text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-[#796B6E] font-sans">
                Or Credentials
              </span>
              <div className="grow border-t border-[#EADBCC]" />
            </div>

            {/* Login Form */}
            <form onSubmit={handleManualLogin} className="space-y-2.5">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#2D2224] mb-1">
                  EMAIL OR USERNAME <span className="text-[#8B1D2C]">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#671628] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-email"
                    type="text"
                    placeholder="admin"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full text-base sm:text-xs rounded-xl border border-[#EADBCC] bg-[#FFFDFB] pl-11 pr-3 py-2 sm:py-2.5 text-[#2D2224] focus:outline-hidden focus:border-[#671628] focus:ring-1 focus:ring-[#671628] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#2D2224] mb-1">
                  PASSWORD
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#671628] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full text-base sm:text-xs rounded-xl border border-[#EADBCC] bg-[#FFFDFB] pl-11 pr-11 py-2 sm:py-2.5 text-[#2D2224] focus:outline-hidden focus:border-[#671628] focus:ring-1 focus:ring-[#671628] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#796B6E] hover:text-[#2D2224] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between text-[11px] pt-0.5">
                <label className="flex items-center gap-1.5 cursor-pointer text-[#2D2224] select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-[#EADBCC] accent-[#671628] cursor-pointer"
                  />
                  <span>Remember Me</span>
                </label>
                <button
                  type="button"
                  onClick={() => alert("Password reset link has been dispatched to your email address.")}
                  className="text-[11px] font-medium text-[#2D2224] hover:text-[#671628] hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>

              {/* Submit Button: Login -> */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-[#671628] hover:bg-[#521120] text-white font-medium text-xs sm:text-[13px] shadow-md shadow-[#671628]/25 flex items-center justify-center gap-1.5 transition-colors cursor-pointer mt-2.5 disabled:opacity-70"
              >
                <span>{loading ? 'Logging in...' : 'Login'}</span>
                {!loading && <ArrowRight className="w-3.5 h-3.5" />}
              </button>
            </form>

            {/* Bottom Footer: Switch to Sign Up */}
            <div className="relative flex items-center justify-center mt-3 pt-1">
              <div className="grow border-t border-[#EADBCC]" />
              <span className="px-3 text-[11px] text-[#796B6E]">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setIsSignUp(true);
                  }}
                  className="font-bold text-[#671628] hover:underline cursor-pointer"
                >
                  Sign Up
                </button>
              </span>
              <div className="grow border-t border-[#EADBCC]" />
            </div>
          </div>
        ) : (
          /* -------------------- VIEW 2: SIGN UP CARD (MATCHING REFERENCE IMAGE) -------------------- */
          <div className="animate-in fade-in duration-150">
            <form onSubmit={handleSignUpSubmit} className="space-y-3 pt-1" autoComplete="off">
              
              {/* Full Name */}
              <div className="relative">
                <User className="w-4 h-4 text-[#671628] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Full Name *"
                  value={signUpData.fullName}
                  onChange={(e) => setSignUpData({ ...signUpData, fullName: e.target.value })}
                  required
                  autoComplete="off"
                  className="w-full text-base sm:text-xs rounded-xl border border-[#EADBCC] bg-[#FFFDFB] pl-11 pr-3 py-2 sm:py-2.5 text-[#2D2224] placeholder:text-[#524346] placeholder:font-normal focus:outline-hidden focus:border-[#671628] focus:ring-1 focus:ring-[#671628] transition-colors"
                />
              </div>

              {/* Email Address */}
              <div className="relative">
                <Mail className="w-4 h-4 text-[#671628] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  placeholder="Email Address *"
                  value={signUpData.email}
                  onChange={(e) => setSignUpData({ ...signUpData, email: e.target.value })}
                  required
                  autoComplete="off"
                  className="w-full text-base sm:text-xs rounded-xl border border-[#EADBCC] bg-[#FFFDFB] pl-11 pr-3 py-2 sm:py-2.5 text-[#2D2224] placeholder:text-[#524346] placeholder:font-normal focus:outline-hidden focus:border-[#671628] focus:ring-1 focus:ring-[#671628] transition-colors"
                />
              </div>

              {/* Mobile Number */}
              <div className="relative">
                <Phone className="w-4 h-4 text-[#671628] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="tel"
                  placeholder="Mobile Number *"
                  value={signUpData.phone}
                  onChange={(e) => setSignUpData({ ...signUpData, phone: e.target.value })}
                  required
                  autoComplete="off"
                  className="w-full text-base sm:text-xs rounded-xl border border-[#EADBCC] bg-[#FFFDFB] pl-11 pr-3 py-2 sm:py-2.5 text-[#2D2224] placeholder:text-[#524346] placeholder:font-normal focus:outline-hidden focus:border-[#671628] focus:ring-1 focus:ring-[#671628] transition-colors"
                />
              </div>

              {/* Password */}
              <div className="relative">
                <Lock className="w-4 h-4 text-[#671628] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showSignUpPassword ? 'text' : 'password'}
                  placeholder="Password *"
                  value={signUpData.password}
                  onChange={(e) => setSignUpData({ ...signUpData, password: e.target.value })}
                  required
                  autoComplete="new-password"
                  className="w-full text-base sm:text-xs rounded-xl border border-[#EADBCC] bg-[#FFFDFB] pl-11 pr-11 py-2 sm:py-2.5 text-[#2D2224] placeholder:text-[#524346] placeholder:font-normal focus:outline-hidden focus:border-[#671628] focus:ring-1 focus:ring-[#671628] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#796B6E] hover:text-[#2D2224] cursor-pointer"
                >
                  {showSignUpPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Confirm Password */}
              <div className="relative">
                <Lock className="w-4 h-4 text-[#671628] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showSignUpConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirm Password *"
                  value={signUpData.confirmPassword}
                  onChange={(e) => setSignUpData({ ...signUpData, confirmPassword: e.target.value })}
                  required
                  autoComplete="new-password"
                  className="w-full text-base sm:text-xs rounded-xl border border-[#EADBCC] bg-[#FFFDFB] pl-11 pr-11 py-2 sm:py-2.5 text-[#2D2224] placeholder:text-[#524346] placeholder:font-normal focus:outline-hidden focus:border-[#671628] focus:ring-1 focus:ring-[#671628] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowSignUpConfirmPassword(!showSignUpConfirmPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#796B6E] hover:text-[#2D2224] cursor-pointer"
                >
                  {showSignUpConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Role Selection */}
              <div>
                <label className="block text-[11px] font-bold text-[#2D2224] mb-1">
                  Role <span className="text-[#8B1D2C]">*</span>
                </label>
                <div className="relative">
                  <Users className="w-4 h-4 text-[#D97706] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="signup-role"
                    value={signUpData.role}
                    onChange={(e) => setSignUpData({ ...signUpData, role: e.target.value })}
                    className="w-full text-base sm:text-xs rounded-xl border border-[#EADBCC] bg-[#FFFDFB] pl-11 pr-10 py-2 sm:py-2.5 text-[#2D2224] appearance-none focus:outline-hidden focus:border-[#671628] focus:ring-1 focus:ring-[#671628] transition-colors cursor-pointer"
                  >
                    <option value="" disabled>Select Role</option>
                    <option value={ROLES.CUSTOMER}>Customer</option>
                    <option value={ROLES.ADMIN}>Admin</option>
                    <option value={ROLES.MANAGER}>Manager</option>
                    <option value={ROLES.KITCHEN}>Kitchen Staff</option>
                    <option value={ROLES.RECEPTIONIST}>Receptionist</option>
                    <option value={ROLES.WAITER}>Waiter Staff</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#796B6E] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* Submit Button: Create Account -> */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-[#671628] hover:bg-[#521120] text-white font-medium text-xs sm:text-[13px] shadow-md shadow-[#671628]/25 flex items-center justify-center gap-1.5 transition-colors cursor-pointer mt-3 disabled:opacity-70"
              >
                <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
                {!loading && <ArrowRight className="w-3.5 h-3.5" />}
              </button>
            </form>

            {/* Bottom Footer: Switch to Login */}
            <div className="relative flex items-center justify-center mt-3 pt-1">
              <div className="grow border-t border-[#EADBCC]" />
              <span className="px-3 text-[11px] text-[#796B6E]">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setIsSignUp(false);
                  }}
                  className="font-bold text-[#671628] hover:underline cursor-pointer"
                >
                  Login
                </button>
              </span>
              <div className="grow border-t border-[#EADBCC]" />
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default LoginPage;
