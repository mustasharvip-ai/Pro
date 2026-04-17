'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { auth, db } from '@/lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { getUserProfile } from '@/lib/database.adapter';

import Image from 'next/image';

export default function Navigation() {
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    let unsubNotifications: (() => void) | null = null;

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      // Clean up previous listener if it exists
      if (unsubNotifications) {
        unsubNotifications();
        unsubNotifications = null;
      }

      if (currentUser) {
        const userProfile = await getUserProfile(currentUser.uid);
        setProfile(userProfile);

        // Listen for unread notifications
        const q = query(
          collection(db, 'notifications'),
          where('userId', '==', currentUser.uid),
          where('read', '==', false)
        );
        unsubNotifications = onSnapshot(q, (snapshot) => {
          setUnreadCount(snapshot.docs.length);
        }, (error) => {
          console.error("Error in Navigation notifications listener:", error);
        });
      } else {
        setProfile(null);
        setUnreadCount(0);
      }
    });

    return () => {
      unsubscribe();
      if (unsubNotifications) {
        unsubNotifications();
      }
    };
  }, []);

  const handleSignOut = async () => {
    await signOut(auth);
    setIsProfileOpen(false);
  };

  const openAIAssistant = () => {
    window.dispatchEvent(new CustomEvent('open-nexus-guide'));
  };

  return (
    <>
      {/* TopAppBar */}
      <header className="fixed top-0 w-full z-50 bg-[#050505]/60 backdrop-blur-2xl flex justify-between items-center px-6 py-4 shadow-[0_20px_40px_rgba(0,242,255,0.06)]">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-2xl font-bold tracking-tighter text-[#e1fdff] font-['Space_Grotesk']">
            Mostasharai
          </Link>
          <nav className="hidden md:flex gap-6">
            <Link href="/" className={`font-['Space_Grotesk'] tracking-tight transition-all ${pathname === '/' ? 'text-[#00f2ff] border-b-2 border-[#00f2ff] pb-1 hover:drop-shadow-[0_0_10px_#00f2ff]' : 'text-[#e5e2e1] opacity-70 hover:text-[#00f2ff] hover:drop-shadow-[0_0_10px_#00f2ff]'}`}>
              Nexus Home
            </Link>
            <Link href="/reels" className={`font-['Space_Grotesk'] tracking-tight transition-all ${pathname === '/reels' ? 'text-[#00f2ff] border-b-2 border-[#00f2ff] pb-1 hover:drop-shadow-[0_0_10px_#00f2ff]' : 'text-[#e5e2e1] opacity-70 hover:text-[#00f2ff] hover:drop-shadow-[0_0_10px_#00f2ff]'}`}>
              Creator Channels
            </Link>
            <Link href="/experts" className={`font-['Space_Grotesk'] tracking-tight transition-all ${pathname === '/experts' ? 'text-[#00f2ff] border-b-2 border-[#00f2ff] pb-1 hover:drop-shadow-[0_0_10px_#00f2ff]' : 'text-[#e5e2e1] opacity-70 hover:text-[#00f2ff] hover:drop-shadow-[0_0_10px_#00f2ff]'}`}>
              Oracle Insights
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <button 
                onClick={openAIAssistant}
                className="p-2 text-[#e5e2e1] opacity-70 hover:text-[#00f2ff] transition-all"
              >
                <span className="material-symbols-outlined">chat_bubble</span>
              </button>
              <Link href="/notifications" className="relative p-2 text-[#e5e2e1] opacity-70 hover:text-[#00f2ff] transition-all">
                <span className="material-symbols-outlined">notifications</span>
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </Link>
              <Link href="/wallet" className="p-2 text-[#e5e2e1] opacity-70 hover:text-[#00f2ff] transition-all flex items-center gap-1">
                <span className="material-symbols-outlined">account_balance_wallet</span>
              </Link>
              
              <div className="relative">
                <div 
                  className="relative w-10 h-10 rounded-full border border-outline-variant/30 overflow-hidden cursor-pointer" 
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                >
                  {profile?.photoURL ? (
                    <Image fill alt="User profile" className="absolute inset-0 w-full h-full object-cover" src={profile.photoURL} referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-surface-container text-primary-container font-bold">
                      {profile?.displayName?.[0] || user.email?.[0].toUpperCase() || '?'}
                    </div>
                  )}
                </div>

                {isProfileOpen && (
                  <div className="absolute left-0 mt-2 w-48 bg-surface-container border border-outline-variant/20 rounded-xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <Link 
                      href={`/profile/${user.uid}`} 
                      className="flex items-center gap-3 px-4 py-2 text-sm text-on-surface hover:bg-primary-container/10 transition-colors font-['Tajawal']"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <span className="material-symbols-outlined text-lg">person</span>
                      الملف الشخصي
                    </Link>
                    <Link 
                      href="/settings" 
                      className="flex items-center gap-3 px-4 py-2 text-sm text-on-surface hover:bg-primary-container/10 transition-colors font-['Tajawal']"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <span className="material-symbols-outlined text-lg">settings</span>
                      الإعدادات
                    </Link>
                    <div className="h-px bg-outline-variant/10 my-1"></div>
                    <button 
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-error hover:bg-error/10 transition-colors font-['Tajawal']"
                    >
                      <span className="material-symbols-outlined text-lg">logout</span>
                      تسجيل الخروج
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <Link href="/login" className="px-4 py-2 rounded-md bg-primary-container text-on-primary-container font-medium hover:shadow-[0_0_20px_#00f2ff] transition-all text-sm font-['Tajawal']">
              تسجيل الدخول
            </Link>
          )}
        </div>
      </header>

      {/* SideNavBar (Right-aligned for RTL) */}
      <aside className="fixed right-0 h-full w-64 border-l border-[#ffffff15] bg-[#131313]/80 backdrop-blur-3xl z-40 hidden lg:flex flex-col py-8 overflow-y-auto mt-16 translate-x-0">
        <div className="px-6 mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-primary-container rounded-sm flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary">hub</span>
            </div>
            <div>
              <p className="text-xl font-black text-[#00f2ff] font-['Space_Grotesk']">Mostasharai</p>
              <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-['Space_Grotesk']">The Digital Oracle</p>
            </div>
          </div>
        </div>
        <nav className="flex-1">
          <Link href="/" className={`flex items-center gap-4 p-4 font-['Space_Grotesk'] font-medium transition-colors ${pathname === '/' ? 'text-[#00f2ff] bg-[#353534]/40 border-r-2 border-[#00f2ff]' : 'text-[#e5e2e1]/60 hover:bg-[#201f1f] hover:text-[#00f2ff]'}`}>
            <span className="material-symbols-outlined">hub</span>
            <span>Nexus Home</span>
          </Link>
          <Link href="/reels" className={`flex items-center gap-4 p-4 font-['Space_Grotesk'] font-medium transition-colors ${pathname === '/reels' ? 'text-[#00f2ff] bg-[#353534]/40 border-r-2 border-[#00f2ff]' : 'text-[#e5e2e1]/60 hover:bg-[#201f1f] hover:text-[#00f2ff]'}`}>
            <span className="material-symbols-outlined">subscriptions</span>
            <span>Creator Channels</span>
          </Link>
          <Link href="/wallet" className={`flex items-center gap-4 p-4 font-['Space_Grotesk'] font-medium transition-colors ${pathname === '/wallet' ? 'text-[#00f2ff] bg-[#353534]/40 border-r-2 border-[#00f2ff]' : 'text-[#e5e2e1]/60 hover:bg-[#201f1f] hover:text-[#00f2ff]'}`}>
            <span className="material-symbols-outlined">query_stats</span>
            <span>Financials</span>
          </Link>
          <Link href="/consultations" className={`flex items-center gap-4 p-4 font-['Space_Grotesk'] font-medium transition-colors ${pathname === '/consultations' ? 'text-[#00f2ff] bg-[#353534]/40 border-r-2 border-[#00f2ff]' : 'text-[#e5e2e1]/60 hover:bg-[#201f1f] hover:text-[#00f2ff]'}`}>
            <span className="material-symbols-outlined">description</span>
            <span>Contracts</span>
          </Link>
          <Link href="/experts" className={`flex items-center gap-4 p-4 font-['Space_Grotesk'] font-medium transition-colors ${pathname === '/experts' ? 'text-[#00f2ff] bg-[#353534]/40 border-r-2 border-[#00f2ff]' : 'text-[#e5e2e1]/60 hover:bg-[#201f1f] hover:text-[#00f2ff]'}`}>
            <span className="material-symbols-outlined">auto_awesome</span>
            <span>Oracle Insights</span>
          </Link>
          { (profile?.role === 'admin' || user?.email === 'bishoysamy390@gmail.com') && (
            <Link href="/admin" className={`flex items-center gap-4 p-4 font-['Space_Grotesk'] font-medium transition-colors ${pathname === '/admin' ? 'text-[#00f2ff] bg-[#353534]/40 border-r-2 border-[#00f2ff]' : 'text-[#e5e2e1]/60 hover:bg-[#201f1f] hover:text-[#00f2ff]'}`}>
              <span className="material-symbols-outlined">admin_panel_settings</span>
              <span>Admin Panel</span>
            </Link>
          )}
        </nav>
        <div className="px-4 mt-auto space-y-2">
          <Link href="/experts" className="w-full py-3 bg-primary-container text-on-primary-container font-bold text-sm tracking-tight hover:shadow-[0_0_20px_#00f2ff] transition-all flex items-center justify-center font-['Space_Grotesk']">
            NEW CONTRACT
          </Link>
          <div className="pt-4 border-t border-outline-variant/10">
            <Link href="/settings" className="w-full flex items-center gap-4 text-[#e5e2e1]/60 p-3 hover:text-[#00f2ff] transition-colors">
              <span className="material-symbols-outlined">settings</span>
              <span className="text-sm font-['Space_Grotesk']">Settings</span>
            </Link>
            <Link href="/support" className="w-full flex items-center gap-4 text-[#e5e2e1]/60 p-3 hover:text-[#00f2ff] transition-colors">
              <span className="material-symbols-outlined">help_outline</span>
              <span className="text-sm font-['Space_Grotesk']">Support</span>
            </Link>
          </div>
        </div>
      </aside>

      {/* Mobile Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 w-full bg-surface-container/80 backdrop-blur-xl border-t border-outline-variant/10 flex justify-around items-center py-3 z-50">
        <Link href="/" className={`flex flex-col items-center gap-1 ${pathname === '/' ? 'text-primary-container' : 'text-on-surface-variant'}`}>
          <span className="material-symbols-outlined" style={{ fontVariationSettings: pathname === '/' ? "'FILL' 1" : "'FILL' 0" }}>home</span>
          <span className="text-[10px] font-bold font-['Space_Grotesk']">Home</span>
        </Link>
        <Link href="/reels" className={`flex flex-col items-center gap-1 ${pathname === '/reels' ? 'text-primary-container' : 'text-on-surface-variant'}`}>
          <span className="material-symbols-outlined" style={{ fontVariationSettings: pathname === '/reels' ? "'FILL' 1" : "'FILL' 0" }}>video_library</span>
          <span className="text-[10px] font-bold font-['Space_Grotesk']">Video</span>
        </Link>
        <Link href="/experts" className={`flex flex-col items-center gap-1 ${pathname === '/experts' ? 'text-primary-container' : 'text-on-surface-variant'}`}>
          <span className="material-symbols-outlined" style={{ fontVariationSettings: pathname === '/experts' ? "'FILL' 1" : "'FILL' 0" }}>group</span>
          <span className="text-[10px] font-bold font-['Space_Grotesk']">Users</span>
        </Link>
        <Link href="/wallet" className={`flex flex-col items-center gap-1 ${pathname === '/wallet' ? 'text-primary-container' : 'text-on-surface-variant'}`}>
          <span className="material-symbols-outlined" style={{ fontVariationSettings: pathname === '/wallet' ? "'FILL' 1" : "'FILL' 0" }}>account_balance_wallet</span>
          <span className="text-[10px] font-bold font-['Space_Grotesk']">Wallet</span>
        </Link>
        {(profile?.role === 'admin' || user?.email === 'bishoysamy390@gmail.com') && (
          <Link href="/admin" className={`flex flex-col items-center gap-1 ${pathname === '/admin' ? 'text-primary-container' : 'text-on-surface-variant'}`}>
            <span className="material-symbols-outlined" style={{ fontVariationSettings: pathname === '/admin' ? "'FILL' 1" : "'FILL' 0" }}>admin_panel_settings</span>
            <span className="text-[10px] font-bold font-['Space_Grotesk']">Shield</span>
          </Link>
        )}
      </nav>
    </>
  );
}