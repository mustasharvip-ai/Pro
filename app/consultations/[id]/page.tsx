'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase';
import { doc, getDoc, collection, query, orderBy, onSnapshot, addDoc, updateDoc } from 'firebase/firestore';
import { getUserProfile } from '@/lib/database.adapter';
import { processConsultationPayment } from '@/lib/payment.adapter';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string;
    email?: string;
    emailVerified?: boolean;
    isAnonymous?: boolean;
    tenantId?: string;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email || undefined,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId || undefined,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export default function ConsultationRoom() {
  const params = useParams();
  const router = useRouter();
  const consultationId = params.id as string;
  
  const [consultation, setConsultation] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [otherUser, setOtherUser] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser || !consultationId) return;

    let unsubscribeMessages: (() => void) | undefined;

    const fetchDetails = async () => {
      try {
        const docRef = doc(db, 'consultations', consultationId);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          setConsultation(data);
          
          // Verify access
          if (data.clientId !== auth.currentUser?.uid && data.expertId !== auth.currentUser?.uid) {
            router.push('/consultations');
            return;
          }

          // Fetch other user profile
          const otherId = data.clientId === auth.currentUser?.uid ? data.expertId : data.clientId;
          const profile = await getUserProfile(otherId);
          setOtherUser(profile);

          // Calculate time left (simplified for MVP: just duration from scheduledAt)
          const endTime = new Date(data.scheduledAt).getTime() + (data.duration * 60000);
          const remaining = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
          setTimeLeft(remaining);

          // Subscribe to messages ONLY after verifying access
          const q = query(
            collection(db, `consultations/${consultationId}/chatMessages`),
            orderBy('createdAt', 'asc')
          );
          
          unsubscribeMessages = onSnapshot(q, (snapshot) => {
            setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
          }, (error) => {
            handleFirestoreError(error, OperationType.GET, `consultations/${consultationId}/chatMessages`);
          });
        }
      } catch (error) {
        console.error('Error fetching consultation:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();

    return () => {
      if (unsubscribeMessages) {
        unsubscribeMessages();
      }
    };
  }, [consultationId, router]);

  // Timer effect
  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleEndSession();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !auth.currentUser) return;

    try {
      await addDoc(collection(db, `consultations/${consultationId}/chatMessages`), {
        senderId: auth.currentUser.uid,
        text: newMessage.trim(),
        createdAt: new Date().toISOString()
      });
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleEndSession = async () => {
    if (!consultation || !auth.currentUser) return;
    
    // Only process payment once (e.g., let the expert trigger it or backend trigger it)
    // For MVP, we'll let the expert end it and process payment.
    if (auth.currentUser.uid === consultation.expertId && consultation.status === 'scheduled') {
      try {
        await processConsultationPayment(consultation.clientId, consultation.expertId, consultation.costNEX);
        // Update status to completed
        await updateDoc(doc(db, 'consultations', consultationId), { status: 'completed' });
      } catch (error) {
         console.error("Error processing payment", error);
      }
    }
    router.push('/consultations');
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 rounded-full bg-primary-container animate-bounce" /></div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-4 h-[calc(100vh-5rem)] flex flex-col md:flex-row gap-4">
      
      {/* Video Area (Mock) */}
      <div className="flex-1 bg-surface-container/40 border border-outline-variant/10 rounded-3xl overflow-hidden relative flex flex-col glass-obsidian">
        <div className="absolute top-4 left-4 right-4 z-10 flex justify-between items-center bg-black/40 backdrop-blur-md px-4 py-2 rounded-2xl border border-outline-variant/20">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-on-surface font-medium font-['Tajawal']">{otherUser?.displayName || 'جاري الاتصال...'}</span>
          </div>
          <div className="flex items-center gap-2 text-primary-container font-mono font-bold bg-primary-container/10 px-3 py-1 rounded-lg">
            <span className="material-symbols-outlined text-sm">schedule</span>
            <span className="font-['Space_Grotesk']">{formatTime(timeLeft)}</span>
          </div>
        </div>

        <div className="flex-1 bg-surface-container-lowest flex items-center justify-center relative">
          <span className="material-symbols-outlined text-9xl text-outline-variant/10">videocam</span>
          <div className="absolute bottom-4 right-4 w-32 h-48 bg-surface-container-highest border-2 border-outline-variant/20 rounded-2xl overflow-hidden shadow-2xl">
             <div className="w-full h-full flex items-center justify-center text-on-surface-variant text-xs font-['Tajawal']">أنت</div>
          </div>
        </div>

        <div className="h-20 bg-surface-container-highest border-t border-outline-variant/20 flex items-center justify-center gap-4">
          <button onClick={handleEndSession} className="w-12 h-12 rounded-full bg-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition-colors flex items-center justify-center">
            <span className="material-symbols-outlined">call_end</span>
          </button>
        </div>
      </div>

      {/* Chat Area */}
      <div className="w-full md:w-96 bg-surface-container/40 border border-outline-variant/10 rounded-3xl flex flex-col overflow-hidden h-[50vh] md:h-auto glass-obsidian">
        <div className="p-4 border-b border-outline-variant/20 bg-surface-container-highest">
          <h3 className="font-bold text-on-surface font-['Tajawal']">الدردشة</h3>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4 hide-scrollbar">
          {messages.map((msg) => {
            const isMe = msg.senderId === auth.currentUser?.uid;
            return (
              <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-2xl text-sm font-['Tajawal'] ${
                  isMe 
                    ? 'bg-primary-container text-on-primary-container rounded-bl-none' 
                    : 'bg-surface-container-highest border border-outline-variant/20 text-on-surface rounded-br-none'
                }`}>
                  {msg.text}
                </div>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleSendMessage} className="p-3 border-t border-outline-variant/20 bg-surface-container-lowest">
          <div className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="اكتب رسالة..."
              className="flex-1 bg-surface-container-highest border border-outline-variant/30 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-primary-container/50 text-on-surface font-['Tajawal']"
            />
            <button
              type="submit"
              disabled={!newMessage.trim()}
              className="p-2 rounded-xl bg-primary-container/10 text-primary-container hover:bg-primary-container/20 disabled:opacity-50 transition-colors"
            >
              <span className="material-symbols-outlined">send</span>
            </button>
          </div>
        </form>
      </div>

    </div>
  );
}
