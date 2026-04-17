'use client';

import { useState, useEffect } from 'react';
import { auth, db } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { subscribeToPosts, createPost, subscribeToTopExperts, getUserProfile } from '@/lib/database.adapter';
import Image from 'next/image';
import Link from 'next/link';
import { collection, doc, getDoc } from 'firebase/firestore';

export default function Home() {
  const [posts, setPosts] = useState<any[]>([]);
  const [topExperts, setTopExperts] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [postContent, setPostContent] = useState('');
  const [sortBy, setSortBy] = useState<'latest' | 'trending'>('latest');
  const [postImageFile, setPostImageFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    let unsubscribePosts: () => void;
    let unsubscribeExperts: () => void;

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      
      if (currentUser) {
        const userProfile = await getUserProfile(currentUser.uid);
        setProfile(userProfile);

        unsubscribePosts = subscribeToPosts(sortBy, (fetchedPosts) => {
          setPosts(fetchedPosts);
        });

        unsubscribeExperts = subscribeToTopExperts((fetchedExperts) => {
          setTopExperts(fetchedExperts);
        });
      } else {
        if (unsubscribePosts) unsubscribePosts();
        if (unsubscribeExperts) unsubscribeExperts();
        setPosts([]);
        setTopExperts([]);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribePosts) unsubscribePosts();
      if (unsubscribeExperts) unsubscribeExperts();
    };
  }, [sortBy]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postContent.trim() || !user) return;
    setIsUploading(true);
    try {
      let mediaURL = '';
      if (postImageFile) {
        const { uploadFile } = await import('@/lib/storage.adapter');
        mediaURL = await uploadFile(postImageFile, `posts/${user.uid}`);
      }
      await createPost(user.uid, postContent, mediaURL, user.displayName, user.photoURL);
      setPostContent('');
      setPostImageFile(null);
      setIsCreatingPost(false);
    } catch (error) {
      console.error("Error creating post:", error);
      alert('حدث خطأ أثناء نشر المنشور');
    } finally {
      setIsUploading(false);
    }
  };

  const handleLike = async (postId: string, likes: string[]) => {
    if (!user) return;
    const isLiked = likes?.includes(user.uid);
    const { updateDoc, doc, arrayUnion, arrayRemove } = await import('firebase/firestore');
    const postRef = doc(db, 'posts', postId);
    
    try {
      if (isLiked) {
        await updateDoc(postRef, { likes: arrayRemove(user.uid) });
      } else {
        await updateDoc(postRef, { likes: arrayUnion(user.uid) });
      }
    } catch (error) {
      console.error("Error toggling like:", error);
    }
  };

  const handleShare = async (postId: string) => {
    const url = `${window.location.origin}/post/${postId}`;
    try {
      await navigator.clipboard.writeText(url);
      alert('تم نسخ الرابط بنجاح!');
    } catch (err) {
      console.error('Failed to copy link: ', err);
    }
  };

  if (authLoading) {
    return <div className="flex justify-center py-20"><div className="w-8 h-8 rounded-full bg-primary-container animate-bounce" /></div>;
  }

  return (
    <>
      {/* Hero Section: Dynamic Stats & Welcome */}
      <section className="mb-12">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-8">
          <div>
            <h2 className="text-5xl md:text-6xl font-['Space_Grotesk'] font-bold tracking-tighter text-primary mb-2">
              {user ? `مرحباً، ${user.displayName || 'مستخدم نيكسوس'}` : 'مرحباً بك في مستشاري نيكسوس'}
            </h2>
            <p className="text-on-surface-variant font-['Tajawal'] text-lg">الرؤى الرقمية جاهزة لتحليلك اليوم.</p>
          </div>
          <div className="flex gap-4">
            <div className="bg-surface-container border-r-2 border-primary-container p-4 min-w-[160px]">
              <p className="text-[10px] uppercase text-on-surface-variant mb-1 font-['Space_Grotesk']">Network Reach</p>
              <p className="text-2xl font-bold font-['Space_Grotesk']">1.2M+</p>
            </div>
            <div className="bg-surface-container border-r-2 border-primary-container p-4 min-w-[160px]">
              <p className="text-[10px] uppercase text-on-surface-variant mb-1 font-['Space_Grotesk']">Active Contracts</p>
              <p className="text-2xl font-bold font-['Space_Grotesk']">24</p>
            </div>
          </div>
        </div>

        {/* Reels Mini-Carousel (Asymmetric Floating) */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          <div className="relative aspect-[9/16] rounded-sm overflow-hidden border border-outline-variant/20 group cursor-pointer">
            <Image fill className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Abstract fluid neon cyan waves" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAknTYO0yjSWyr-8uUT232lcCPBAswagUljJ6Cdq4NTjuaS_FBuVpCFxU7y7aMCJDSR3YFUOeuVxedP0izgjBmmiP6y5mls0wSKg3QrxduUqmUK_VQ4jaB1hGdCy376SQnR68vH_VFpya_hDXkdza80r2TTgye2BSb_uff4thLITSmht31BoQI1gZhgP4Bv3-dijzaDsv4cQgyWngCYuUcYhbTIZB9zcf1oJ9NVpGKFQmmhJV4yN-rt5CUNVN0hzgYqyhrVyhwVkCQY" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
            <div className="absolute bottom-3 right-3">
              <span className="material-symbols-outlined text-primary text-2xl" style={{fontVariationSettings: "'FILL' 1"}}>play_circle</span>
            </div>
          </div>
          <div className="relative aspect-[9/16] rounded-sm overflow-hidden border border-outline-variant/20 group cursor-pointer translate-y-4">
            <Image fill className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Geometric crystalline structures" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBU5UG1RHGkykPeisrQ38IsGBade4E3BTnbsusNRREyOCSY9jOWfZP8KU8vZMIHOWZUIvYZ3DE6ua1H4_RfbIXf7CwAdLwuXKcYzwkFirZyR8uw2AD6zimkkmDC4O72hig3HozL2InX1LqYOA6vveEQn3ZxPwxcUrUKYLcxGhUk3YMAeoiLP-kosMWLl9ZIWr_lk20nwRZfiBsHYiDgKuYPjPGsoTzz477HGugdwzl49ii7edNx2HuLGm4KeldiAeHN1ru5eTbnOjxY" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
            <div className="absolute bottom-3 right-3 text-sm font-['Tajawal'] text-primary">تحليل السوق</div>
          </div>
          <div className="relative aspect-[9/16] rounded-sm overflow-hidden border border-outline-variant/20 group cursor-pointer hidden md:block">
            <Image fill className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Macro view of a glowing microchip" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAaHx-UdCRKYC_QPLtxbJaIZsGh6QZjXUrUfnaSxNi-F6N-rNKSVqZCawup26etSTwC4xk4mkhFJzbY36NyE3tta1B-1FBl95BYroKVQswE7TQviQXIiWzCJf3LaKixTHJdrkTMDcvCt0E6rAtHZosmU-GfCwePwHWnifnImqHHjBYqp_9N1CdrVjvj4LykSk1tTBFLnYWnmrV59VGISgQ3_oPl2PU8Ocs4O20gJDWSWbNqK_lF6_t9o9NjfdQQteKax-ScZHTzY9H3" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
          </div>
          <div className="relative aspect-[9/16] rounded-sm overflow-hidden border border-outline-variant/20 group cursor-pointer hidden md:block translate-y-4">
            <Image fill className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Swirling iridescent liquid silk" src="https://lh3.googleusercontent.com/aida-public/AB6AXuALkgpVrfgjAu0ZwXcRl6sWlryBYfRS2lMDFjTeO6URCicfRABMsgb4eBoaSIJvc0F_PfWLIakpYaMtqviXpYuveTrk3KbqcisYwDTkIcIg2i9n5wBt4gl6XuhmQlzBv7cfPcLkMXw9iU-t8DekzwIEOeltqrh3N_Ozr242Mv9JsQuNyTmuoLPWMx_F1F_OKOZDexFuHBjuK2cjkCm2J0xG3tJezAlJm6e9xt_RV9MxDd_n-oxKkbvtc7QvpotooMEqvbiF5RHOyIke" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
          </div>
          <div className="relative aspect-[9/16] rounded-sm overflow-hidden border border-outline-variant/20 group cursor-pointer hidden lg:block">
            <Image fill className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Abstract representation of big data neural networks" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD-DGwKwI_aA7Kq_PIeeaKKJoNh-d9dg41C2Y3kIHwTdBEgu1aCiyqmqqnOhLkbxxejfcxAfavDW2ZX2MVacTihItNDZGCIyZvGMb7yxq-n7ebL8qKoWd971SQaEayh5XjXH2iumaUIAH19yxZ_WAK1kpjr9DaLPvG0n7QcCOGfJNFh4VtJ4gW5-deX0jR6ub3b7JNLPXO8cHoYefOF7ei0Ipgh7JYY56o1FI5EM57nzyL7S1lbMK2UwRSw8srBDMWj3FEgr9P_VdJa" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
          </div>
        </div>
      </section>

      {/* Bento Grid Content */}
      <div className="grid grid-cols-12 gap-8">
        {/* Feed (Main Content) */}
        <div className="col-span-12 lg:col-span-8 space-y-8">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-['Space_Grotesk'] font-bold text-primary flex items-center gap-3">
              <span className="material-symbols-outlined">dynamic_feed</span>
              الخلاصة الموحدة
            </h3>
            <div className="flex gap-4">
              <button 
                onClick={() => setIsCreatingPost(true)}
                className="px-6 py-2 bg-primary-container text-on-primary-container font-bold rounded-xl hover:shadow-[0_0_20px_#00f2ff] transition-all font-['Tajawal'] flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-sm">add</span>
                إنشاء منشور
              </button>
              <div className="flex gap-2">
                <button 
                  onClick={() => setSortBy('latest')}
                  className={`px-4 py-1 text-xs font-bold ${sortBy === 'latest' ? 'border border-primary-container text-primary-container' : 'border border-outline-variant/30 text-on-surface-variant'}`}
                >
                  LATEST
                </button>
                <button 
                  onClick={() => setSortBy('trending')}
                  className={`px-4 py-1 text-xs font-bold ${sortBy === 'trending' ? 'border border-primary-container text-primary-container' : 'border border-outline-variant/30 text-on-surface-variant'}`}
                >
                  TRENDING
                </button>
              </div>
            </div>
          </div>

          {posts.length === 0 ? (
            <div className="text-center py-20 bg-surface-container/20 rounded-3xl border border-outline-variant/10 font-['Tajawal'] text-on-surface-variant">
              لا توجد منشورات حالياً. كن أول من ينشر!
            </div>
          ) : (
            posts.map(post => (
              <article key={post.id} className="bg-surface-container/40 border border-outline-variant/10 p-6 glass-obsidian rounded-2xl">
                <div className="flex justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-sm bg-surface-container-highest border border-primary-container/30 overflow-hidden relative">
                      {post.authorPhoto ? (
                        <Image fill src={post.authorPhoto} alt={post.authorName} className="object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <span className="material-symbols-outlined text-primary-container flex items-center justify-center h-full w-full">person</span>
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-primary">{post.authorName || 'مستخدم نيكسوس'}</h4>
                      <p className="text-xs text-on-surface-variant">{new Date(post.createdAt).toLocaleDateString('ar-EG')} • عام</p>
                    </div>
                  </div>
                  <button className="text-on-surface-variant hover:text-primary"><span className="material-symbols-outlined">more_horiz</span></button>
                </div>
                <p className="text-on-surface leading-relaxed mb-6 font-['Tajawal']">
                  {post.content}
                </p>
                {post.mediaURL && (
                  <div className="aspect-video w-full overflow-hidden bg-surface-container mb-6 border border-outline-variant/10 rounded-xl relative">
                    <Image fill className="w-full h-full object-cover" alt="Post content" src={post.mediaURL} referrerPolicy="no-referrer" />
                  </div>
                )}
                <div className="flex items-center gap-6 border-t border-outline-variant/10 pt-4">
                  <button 
                    onClick={() => handleLike(post.id, post.likes || [])}
                    className={`flex items-center gap-2 transition-colors ${post.likes?.includes(user?.uid) ? 'text-primary-container' : 'text-on-surface-variant hover:text-primary-container'}`}
                  >
                    <span className="material-symbols-outlined" style={{fontVariationSettings: post.likes?.includes(user?.uid) ? "'FILL' 1" : "'FILL' 0"}}>favorite</span>
                    <span className="text-sm font-['Space_Grotesk']">{post.likes?.length || 0}</span>
                  </button>
                  <button className="flex items-center gap-2 text-on-surface-variant hover:text-primary-container transition-colors">
                    <span className="material-symbols-outlined">chat_bubble</span>
                    <span className="text-sm font-['Space_Grotesk']">{post.commentsCount || 0}</span>
                  </button>
                  <button onClick={() => handleShare(post.id)} className="flex items-center gap-2 text-on-surface-variant hover:text-primary-container transition-colors mr-auto">
                    <span className="material-symbols-outlined">share</span>
                  </button>
                </div>
              </article>
            ))
          )}
        </div>

        {/* Right Sidebar: Top Experts & Insights */}
        <div className="col-span-12 lg:col-span-4 space-y-8">
          {/* Top Experts Section */}
          <div className="bg-surface-container p-6 border-r-2 border-primary-container neon-glow-primary">
            <h3 className="text-xl font-['Space_Grotesk'] font-bold text-primary mb-6 flex items-center gap-3">
              <span className="material-symbols-outlined">workspace_premium</span>
              نخبة الخبراء
            </h3>
            <div className="space-y-6">
              {topExperts.length === 0 ? (
                <p className="text-xs text-on-surface-variant font-['Tajawal']">لا يوجد خبراء متاحون حالياً.</p>
              ) : (
                topExperts.map(expert => (
                  <div key={expert.id} className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary-container/20 flex items-center justify-center text-primary-container border border-primary-container/30 relative overflow-hidden">
                      {expert.photoURL ? (
                        <Image fill src={expert.photoURL} alt={expert.displayName} className="object-cover" />
                      ) : (
                        <span className="material-symbols-outlined" style={{fontVariationSettings: "'FILL' 1"}}>person</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-sm">{expert.displayName || 'خبير نيكسوس'}</p>
                      <p className="text-[10px] text-on-surface-variant">{expert.title}</p>
                    </div>
                    <Link href={`/expert/${expert.uid}`} className="text-primary-container text-xs font-bold px-3 py-1 border border-primary-container/20 hover:bg-primary-container hover:text-on-primary transition-all">عرض</Link>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Create Post Modal */}
      {isCreatingPost && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-surface-container border border-outline-variant/20 rounded-3xl p-8 w-full max-w-lg glass-obsidian">
            <h3 className="text-xl font-bold text-primary mb-6 font-['Tajawal']">إنشاء منشور جديد</h3>
            <form onSubmit={handleCreatePost} className="space-y-4">
              <div>
                <textarea 
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  placeholder="ماذا يدور في ذهنك؟"
                  rows={4}
                  required
                  className="w-full bg-surface-container-highest border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:outline-none focus:border-primary-container/50 font-['Tajawal']"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-1 font-['Tajawal']">صورة (اختياري)</label>
                {postImageFile ? (
                  <div className="bg-surface-container-highest border border-outline-variant/30 rounded-xl px-4 py-3 text-primary-container flex items-center justify-between">
                    <span className="text-sm font-['Tajawal']">{postImageFile.name}</span>
                    <button type="button" onClick={() => setPostImageFile(null)} className="text-error hover:text-error/80">
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                  </div>
                ) : (
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={(e) => setPostImageFile(e.target.files?.[0] || null)}
                    className="w-full bg-surface-container-highest border border-outline-variant/30 rounded-xl px-4 py-2 text-on-surface focus:outline-none focus:border-primary-container/50 font-['Space_Grotesk'] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-container/10 file:text-primary-container hover:file:bg-primary-container/20"
                  />
                )}
              </div>
              <div className="flex gap-4 mt-6">
                <button type="submit" disabled={isUploading} className="flex-1 py-3 bg-primary-container text-on-primary-container font-bold rounded-xl hover:shadow-[0_0_20px_#00f2ff] transition-all font-['Tajawal'] disabled:opacity-50">
                  {isUploading ? 'جاري النشر...' : 'نشر'}
                </button>
                <button type="button" onClick={() => setIsCreatingPost(false)} disabled={isUploading} className="flex-1 py-3 border border-outline-variant/30 text-on-surface-variant font-bold rounded-xl hover:bg-outline-variant/10 transition-all font-['Tajawal'] disabled:opacity-50">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}