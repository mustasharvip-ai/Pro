'use client';

import { useState, useEffect, use } from 'react';
import { auth, db } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { getUserProfile } from '@/lib/database.adapter';
import { doc, getDoc, collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function ExpertDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: expertId } = use(params);
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [expert, setExpert] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [bookingDuration, setBookingDuration] = useState(30);
  const [bookingStatus, setBookingStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [isBooking, setIsBooking] = useState(false);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    const fetchExpert = async () => {
      try {
        // Fetch expert doc
        const q = query(collection(db, 'experts'), where('uid', '==', expertId));
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          const expertData = snapshot.docs[0].data();
          // Fetch user profile for name and photo
          const userData = await getUserProfile(expertId);
          setExpert({ ...expertData, ...userData, id: snapshot.docs[0].id });
        }
      } catch (error) {
        console.error("Error fetching expert:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchExpert();

    return () => unsubscribeAuth();
  }, [expertId]);

  const handleBookConsultation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !expert || !bookingDate || !bookingTime) return;

    try {
      const scheduledAt = new Date(`${bookingDate}T${bookingTime}`).toISOString();
      const costNEX = (bookingDuration / 60) * expert.hourlyRateNEX;

      await addDoc(collection(db, 'consultations'), {
        clientId: user.uid,
        expertId: expert.uid,
        scheduledAt,
        duration: bookingDuration,
        costNEX,
        status: 'scheduled',
        createdAt: new Date().toISOString()
      });

      // Create notification for expert
      await addDoc(collection(db, 'notifications'), {
        userId: expert.uid,
        type: 'consultation',
        title: 'حجز استشارة جديد',
        message: `تم حجز استشارة جديدة معك يوم ${bookingDate} الساعة ${bookingTime}.`,
        read: false,
        createdAt: new Date().toISOString()
      });

      setIsBooking(false);
      setBookingStatus({ type: 'success', message: 'تم حجز الاستشارة بنجاح!' });
      setTimeout(() => setBookingStatus(null), 5000);
    } catch (error) {
      console.error('Error booking consultation:', error);
      setBookingStatus({ type: 'error', message: 'حدث خطأ أثناء حجز الاستشارة.' });
      setTimeout(() => setBookingStatus(null), 5000);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 rounded-full bg-primary-container animate-bounce" /></div>;
  if (!expert) return <div className="text-center py-20 font-['Tajawal'] text-on-surface-variant">الخبير غير موجود.</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-surface-container/40 border border-outline-variant/10 rounded-3xl p-8 mb-8 glass-obsidian relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-container/5 rounded-full blur-3xl -mr-32 -mt-32"></div>
        
        <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
          <div className="relative w-40 h-40 rounded-full border-4 border-primary-container/30 overflow-hidden shadow-2xl">
            {expert.photoURL ? (
              <Image fill src={expert.photoURL} alt={expert.displayName} className="object-cover" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-surface-container-highest text-primary-container text-5xl font-bold">
                {expert.displayName?.[0] || '?'}
              </div>
            )}
          </div>
          
          <div className="flex-1 text-center md:text-right">
            <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
              <h1 className="text-3xl font-bold text-primary font-['Space_Grotesk']">{expert.displayName}</h1>
              <span className="material-symbols-outlined text-primary-container" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
            </div>
            <p className="text-xl text-primary-container mb-4 font-['Tajawal']">{expert.title}</p>
            
            <div className="flex flex-wrap justify-center md:justify-start gap-6 mb-6">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-tertiary-container" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="font-bold font-['Space_Grotesk']">{expert.rating || 'جديد'}</span>
                <span className="text-xs text-on-surface-variant font-['Tajawal']">({expert.reviewsCount || 0} تقييم)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-container">payments</span>
                <span className="font-bold font-['Space_Grotesk']">{expert.hourlyRateNEX} NEX</span>
                <span className="text-xs text-on-surface-variant font-['Tajawal']">/ ساعة</span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center md:justify-start gap-2">
              {expert.categories?.map((cat: string) => (
                <span key={cat} className="px-3 py-1 bg-primary-container/10 border border-primary-container/20 rounded-full text-xs text-primary-container font-['Tajawal']">
                  {cat}
                </span>
              ))}
            </div>
          </div>

          <button 
            onClick={() => setIsBooking(true)}
            className="px-8 py-4 bg-primary-container text-on-primary-container font-bold rounded-2xl hover:shadow-[0_0_30px_#00f2ff] transition-all font-['Tajawal'] text-lg flex items-center gap-2"
          >
            <span className="material-symbols-outlined">calendar_month</span>
            احجز الآن
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <section className="bg-surface-container/40 border border-outline-variant/10 p-8 rounded-3xl glass-obsidian">
            <h2 className="text-xl font-bold text-primary mb-4 font-['Tajawal']">عن الخبير</h2>
            <p className="text-on-surface leading-relaxed font-['Tajawal'] whitespace-pre-wrap">
              {expert.bio}
            </p>
          </section>

          <section className="bg-surface-container/40 border border-outline-variant/10 p-8 rounded-3xl glass-obsidian">
            <h2 className="text-xl font-bold text-primary mb-4 font-['Tajawal']">التقييمات</h2>
            <div className="text-center py-10 text-on-surface-variant font-['Tajawal']">
              لا توجد تقييمات بعد لهذا الخبير.
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="bg-primary-container/10 border border-primary-container/20 p-6 rounded-3xl glass-obsidian">
            <h3 className="font-bold text-primary-container mb-4 font-['Tajawal']">معلومات الجلسة</h3>
            <ul className="space-y-4">
              <li className="flex items-center gap-3 text-sm text-on-surface">
                <span className="material-symbols-outlined text-primary-container">videocam</span>
                <span className="font-['Tajawal']">جلسة فيديو مباشرة</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-on-surface">
                <span className="material-symbols-outlined text-primary-container">chat</span>
                <span className="font-['Tajawal']">دردشة نصية فورية</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-on-surface">
                <span className="material-symbols-outlined text-primary-container">verified_user</span>
                <span className="font-['Tajawal']">ضمان استعادة الأموال</span>
              </li>
            </ul>
          </section>
        </div>
      </div>

      {/* Booking Modal */}
      {isBooking && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-surface-container border border-outline-variant/20 rounded-3xl p-8 w-full max-w-md glass-obsidian">
            <h3 className="text-xl font-bold text-primary mb-6 font-['Tajawal']">حجز استشارة</h3>
            <form onSubmit={handleBookConsultation} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-1 font-['Tajawal']">التاريخ</label>
                <input 
                  type="date" 
                  required
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full bg-surface-container-highest border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:outline-none focus:border-primary-container/50 font-['Space_Grotesk']"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-1 font-['Tajawal']">الوقت</label>
                <input 
                  type="time" 
                  required
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  className="w-full bg-surface-container-highest border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:outline-none focus:border-primary-container/50 font-['Space_Grotesk']"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-1 font-['Tajawal']">المدة (بالدقائق)</label>
                <select 
                  value={bookingDuration}
                  onChange={(e) => setBookingDuration(Number(e.target.value))}
                  className="w-full bg-surface-container-highest border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:outline-none focus:border-primary-container/50 font-['Tajawal']"
                >
                  <option value={15}>15 دقيقة</option>
                  <option value={30}>30 دقيقة</option>
                  <option value={45}>45 دقيقة</option>
                  <option value={60}>60 دقيقة</option>
                </select>
              </div>
              <div className="p-4 bg-primary-container/10 border border-primary-container/20 rounded-2xl mt-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-on-surface-variant font-['Tajawal']">التكلفة الإجمالية:</span>
                  <span className="text-xl font-bold text-primary-container font-['Space_Grotesk']">
                    {((bookingDuration / 60) * expert.hourlyRateNEX).toFixed(2)} NEX
                  </span>
                </div>
              </div>
              <div className="flex gap-4 mt-6">
                <button type="submit" className="flex-1 py-3 bg-primary-container text-on-primary-container font-bold rounded-xl hover:shadow-[0_0_20px_#00f2ff] transition-all font-['Tajawal']">تأكيد</button>
                <button type="button" onClick={() => setIsBooking(false)} className="flex-1 py-3 border border-outline-variant/30 text-on-surface-variant font-bold rounded-xl hover:bg-outline-variant/10 transition-all font-['Tajawal']">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Booking Status Toast */}
      {bookingStatus && (
        <div className={`fixed bottom-8 right-8 z-[110] px-6 py-4 rounded-2xl shadow-2xl border backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4 duration-300 font-['Tajawal'] ${
          bookingStatus.type === 'success' 
            ? 'bg-green-500/20 border-green-500/30 text-green-400' 
            : 'bg-red-500/20 border-red-500/30 text-red-400'
        }`}>
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined">
              {bookingStatus.type === 'success' ? 'check_circle' : 'error'}
            </span>
            <p className="font-bold">{bookingStatus.message}</p>
          </div>
        </div>
      )}
    </div>
  );
}
