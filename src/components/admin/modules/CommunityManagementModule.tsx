import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  MessageSquare, 
  Search, 
  Trash2, 
  Pin, 
  Lock, 
  Flag, 
  CheckCircle2, 
  User, 
  Calendar, 
  ThumbsUp,
  MessageCircle
} from 'lucide-react';

export const CommunityManagementModule: React.FC = () => {
  const { addAuditLog } = useApp();
  const [searchTerm, setSearchTerm] = useState('');

  const [communityDiscussions, setCommunityDiscussions] = useState([
    {
      id: 'disc-101',
      title: 'Protocol Guidelines for Vamana Karma in Kaphaja Asthma',
      content: 'Seeking peer consensus on pre-procedure Snehana dosage timing for elderly patients with chronic respiratory congestion.',
      authorName: 'Dr. Ananya Vaidya',
      authorSpecialty: 'Panchakarma',
      createdAt: '2026-07-22',
      likes: 18,
      commentCount: 7,
      isPinned: true,
      tags: ['Panchakarma', 'Vamana', 'Pranavaha']
    },
    {
      id: 'disc-102',
      title: 'Standardization of Mahatriphaladi Ghrita in Chronic Eye Strain',
      content: 'Observational notes regarding Tarpana duration and temperature stability in clinical practice settings.',
      authorName: 'Dr. Rajesh Sharma',
      authorSpecialty: 'Shalakya Tantra',
      createdAt: '2026-07-20',
      likes: 12,
      commentCount: 4,
      isPinned: false,
      tags: ['Shalakya', 'Tarpana', 'Netra']
    }
  ]);

  const filteredDiscussions = communityDiscussions.filter(d => 
    d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.authorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleDelete = (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete discussion thread: "${title}"?`)) {
      setCommunityDiscussions(prev => prev.filter(d => d.id !== id));
      addAuditLog('COMMUNITY_THREAD_DELETED', 'ADMIN', 'WARN', `Discussion "${title}" removed by Owner.`);
      alert(`Discussion thread deleted.`);
    }
  };

  const handlePin = (id: string, title: string) => {
    setCommunityDiscussions(prev => prev.map(d => d.id === id ? { ...d, isPinned: !d.isPinned } : d));
    addAuditLog('COMMUNITY_THREAD_PINNED_TOGGLE', 'ADMIN', 'INFO', `Discussion "${title}" pin status updated.`);
  };

  return (
    <div className="space-y-6">
      
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-teal-700" />
            Practitioner Community & Research Discussions Moderation
          </h2>
          <p className="text-xs text-slate-500">
            Monitor clinical Q&A threads, pin highlighted research topics, or remove policy-violating comments.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-teal-50 text-teal-800 text-xs font-bold rounded-xl border border-teal-200">
            Active Threads: {communityDiscussions.length}
          </span>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search discussion title, author, tag..."
            className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 outline-none"
          />
        </div>
      </div>

      {/* Discussion List */}
      <div className="space-y-3">
        {filteredDiscussions.map((d) => (
          <div key={d.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {d.isPinned && (
                    <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-bold rounded flex items-center gap-1">
                      <Pin className="w-3 h-3" /> Pinned
                    </span>
                  )}
                  <h3 className="font-serif font-bold text-slate-900 text-sm">{d.title}</h3>
                </div>
                <p className="text-xs text-slate-600 line-clamp-2">{d.content}</p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => handlePin(d.id, d.title)}
                  title="Toggle Pin"
                  className="p-2 bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-800 rounded-xl transition text-xs font-semibold"
                >
                  <Pin className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(d.id, d.title)}
                  title="Delete Thread"
                  className="p-2 bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-700 rounded-xl transition text-xs font-semibold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 pt-3 border-t border-slate-100 gap-2">
              <div className="flex items-center gap-4">
                <span className="font-bold text-slate-800">By {d.authorName} ({d.authorSpecialty})</span>
                <span>{d.createdAt}</span>
                <span className="flex items-center gap-1 font-semibold text-emerald-700">
                  <ThumbsUp className="w-3 h-3" /> {d.likes} Likes
                </span>
                <span className="flex items-center gap-1 font-semibold text-indigo-700">
                  <MessageCircle className="w-3 h-3" /> {d.commentCount} Replies
                </span>
              </div>

              <div className="flex gap-1">
                {d.tags.map((tag, i) => (
                  <span key={i} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md font-mono text-[10px]">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
