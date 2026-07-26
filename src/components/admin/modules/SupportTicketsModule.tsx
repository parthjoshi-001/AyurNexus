import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { SupportTicket } from '../../../types';
import { 
  LifeBuoy, 
  Search, 
  MessageSquare, 
  CheckCircle2, 
  Clock, 
  User, 
  Send,
  X
} from 'lucide-react';

export const SupportTicketsModule: React.FC = () => {
  const { supportTickets, replyToSupportTicket, updateTicketStatus, addAuditLog } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'OPEN' | 'RESOLVED'>('ALL');
  
  const [activeReplyTicket, setActiveReplyTicket] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState('');

  const filteredTickets = supportTickets.filter(t => {
    const matchesSearch = 
      t.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.doctorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.doctorEmail.toLowerCase().includes(searchTerm.toLowerCase());

    if (statusFilter === 'OPEN') return matchesSearch && t.status === 'OPEN';
    if (statusFilter === 'RESOLVED') return matchesSearch && t.status === 'RESOLVED';
    return matchesSearch;
  });

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReplyTicket) return;

    replyToSupportTicket(activeReplyTicket.id, replyText);
    updateTicketStatus(activeReplyTicket.id, 'RESOLVED');
    addAuditLog('SUPPORT_TICKET_RESOLVED', 'ADMIN', 'INFO', `Replied and resolved ticket #${activeReplyTicket.id} for ${activeReplyTicket.doctorEmail}`);

    alert(`Reply sent to ${activeReplyTicket.doctorEmail}. Ticket resolved.`);
    setActiveReplyTicket(null);
    setReplyText('');
  };

  return (
    <div className="space-y-6">
      
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 flex items-center gap-2">
            <LifeBuoy className="w-5 h-5 text-emerald-700" />
            Practitioner Support Desk & Inquiry Helpdesk
          </h2>
          <p className="text-xs text-slate-500">
            Respond to verification inquiries, registration assistance, and case report formatting questions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-200">
            Open Tickets: {supportTickets.filter(t => t.status === 'OPEN').length}
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-3 justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2 w-full md:w-80 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search subject, doctor, email..."
            className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          {(['ALL', 'OPEN', 'RESOLVED'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${
                statusFilter === st
                  ? 'bg-emerald-800 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Tickets List */}
      <div className="space-y-3">
        {filteredTickets.map((ticket) => (
          <div key={ticket.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    ticket.status === 'OPEN' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {ticket.status}
                  </span>
                  <h3 className="font-serif font-bold text-slate-900 text-sm">{ticket.subject}</h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{ticket.message}</p>
              </div>

              {ticket.status === 'OPEN' && (
                <button
                  onClick={() => {
                    setActiveReplyTicket(ticket);
                    setReplyText(`Dear ${ticket.doctorName},\n\nThank you for reaching out to the AyurNexus Medical Council auditor desk. `);
                  }}
                  className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold shrink-0 shadow-sm transition flex items-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" /> Reply & Resolve
                </button>
              )}
            </div>

            {ticket.replies && ticket.replies.length > 0 && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-2">
                <div className="font-bold text-slate-900 text-[11px] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Council Official Response:
                </div>
                {ticket.replies.map(r => (
                  <p key={r.id} className="italic pl-2 border-l-2 border-emerald-500">{r.message}</p>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-100">
              <span>Doctor: <strong className="text-slate-800">{ticket.doctorName}</strong> ({ticket.doctorEmail})</span>
              <span>Submitted: {ticket.date}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Reply Modal */}
      {activeReplyTicket && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSendReply} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b pb-3 border-slate-100">
              <h3 className="font-serif font-bold text-slate-900 text-base">Reply to Ticket #{activeReplyTicket.id}</h3>
              <button type="button" onClick={() => setActiveReplyTicket(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-700 border border-slate-200 space-y-1">
              <span className="font-bold text-slate-900">{activeReplyTicket.subject}</span>
              <p className="text-[11px] text-slate-600">{activeReplyTicket.message}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Council Response Message</label>
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={5}
                required
                className="w-full p-3 border border-slate-200 rounded-xl text-xs outline-none focus:border-emerald-700"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveReplyTicket(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-800 text-white text-xs font-bold rounded-xl hover:bg-emerald-900 shadow-md flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Dispatch Reply & Resolve
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
};
