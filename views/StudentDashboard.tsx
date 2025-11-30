
import React, { useState, useEffect } from 'react';
import { User, Expense, Complaint, ComplaintType, BroadcastMessage, MessMenu, CalendarEvent } from '../types';
import { ChatInterface } from '../components/ChatInterface';
import { SOSButton } from '../components/SOSButton';
import { MockBackend } from '../services/mockBackend';
import { Bell, Wallet, MessageSquare, Menu, PlusCircle, CheckCircle, Utensils, Coffee, Sun, Moon, Sunrise, Megaphone, Calendar as CalendarIcon, Clock, MapPin } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface StudentDashboardProps {
  user: User;
  onLogout: () => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'home' | 'mess' | 'expenses' | 'complaints' | 'noticeboard' | 'calendar'>('home');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [broadcasts, setBroadcasts] = useState<BroadcastMessage[]>([]);
  const [messMenu, setMessMenu] = useState<MessMenu[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [complaintDesc, setComplaintDesc] = useState('');
  const [complaintType, setComplaintType] = useState<ComplaintType>(ComplaintType.GENERAL);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000); // Poll for broadcasts
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    const e = await MockBackend.getExpenses(user.id);
    const b = await MockBackend.getBroadcasts();
    const m = await MockBackend.getWeeklyMenu();
    const ev = await MockBackend.getEvents();
    setExpenses(e);
    setBroadcasts(b);
    setMessMenu(m);
    setEvents(ev);
  };

  const handleExpenseAdd = async () => {
     // For demo simplicity, adding a fixed mock expense
     await MockBackend.logExpense(user.id, "Food", 120, "Lunch at Canteen");
     loadData();
  };

  const handleComplaintSubmit = async () => {
    if (!complaintDesc) return;
    await MockBackend.createComplaint(user, complaintType, complaintDesc);
    setComplaintDesc('');
    alert("Complaint lodged successfully!");
  };

  const getTodayMenu = () => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const today = days[new Date().getDay()];
    return messMenu.find(m => m.day === today);
  };

  const todayMenu = getTodayMenu();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-white p-4 shadow-sm flex justify-between items-center sticky top-0 z-10">
        <h1 className="font-bold text-gray-800">Hi, {user.name}</h1>
        <button onClick={onLogout} className="text-sm text-red-500">Logout</button>
      </div>

      {/* Sidebar (Desktop) */}
      <div className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 p-6">
        <h1 className="text-2xl font-bold text-gcp-blue mb-8">Hostel AI</h1>
        <nav className="space-y-4 flex-1">
          <button onClick={() => setActiveTab('home')} className={`flex items-center gap-3 w-full p-3 rounded-lg ${activeTab === 'home' ? 'bg-blue-50 text-gcp-blue' : 'text-gray-600 hover:bg-gray-50'}`}>
            <Menu className="w-5 h-5" /> Home
          </button>
          <button onClick={() => setActiveTab('noticeboard')} className={`flex items-center gap-3 w-full p-3 rounded-lg ${activeTab === 'noticeboard' ? 'bg-blue-50 text-gcp-blue' : 'text-gray-600 hover:bg-gray-50'}`}>
            <Megaphone className="w-5 h-5" /> Notice Board
          </button>
           <button onClick={() => setActiveTab('calendar')} className={`flex items-center gap-3 w-full p-3 rounded-lg ${activeTab === 'calendar' ? 'bg-blue-50 text-gcp-blue' : 'text-gray-600 hover:bg-gray-50'}`}>
            <CalendarIcon className="w-5 h-5" /> Calendar
          </button>
          <button onClick={() => setActiveTab('mess')} className={`flex items-center gap-3 w-full p-3 rounded-lg ${activeTab === 'mess' ? 'bg-blue-50 text-gcp-blue' : 'text-gray-600 hover:bg-gray-50'}`}>
            <Utensils className="w-5 h-5" /> Mess Menu
          </button>
          <button onClick={() => setActiveTab('expenses')} className={`flex items-center gap-3 w-full p-3 rounded-lg ${activeTab === 'expenses' ? 'bg-blue-50 text-gcp-blue' : 'text-gray-600 hover:bg-gray-50'}`}>
            <Wallet className="w-5 h-5" /> Expenses
          </button>
          <button onClick={() => setActiveTab('complaints')} className={`flex items-center gap-3 w-full p-3 rounded-lg ${activeTab === 'complaints' ? 'bg-blue-50 text-gcp-blue' : 'text-gray-600 hover:bg-gray-50'}`}>
            <MessageSquare className="w-5 h-5" /> Complaints
          </button>
        </nav>
        <button onClick={onLogout} className="text-gray-500 hover:text-red-500 text-sm">Sign Out</button>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-4 md:p-8 overflow-y-auto">
        
        {/* Recent Alerts Banner (Only show on Home) */}
        {activeTab === 'home' && broadcasts.length > 0 && (
          <div className="mb-6 space-y-2">
             {broadcasts.slice(0, 1).map(b => (
               <div key={b.id} className="bg-yellow-50 border-l-4 border-gcp-yellow p-4 rounded-r-lg flex items-start gap-3 shadow-sm">
                 <Bell className="w-5 h-5 text-gcp-yellow mt-0.5" />
                 <div>
                   <p className="text-sm font-semibold text-gray-800">{b.senderName} says:</p>
                   <p className="text-gray-700">{b.text}</p>
                 </div>
               </div>
             ))}
          </div>
        )}

        {activeTab === 'home' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <ChatInterface />
              
              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold">Upcoming Events</h3>
                    <button onClick={() => setActiveTab('calendar')} className="text-xs text-gcp-blue font-medium">View All</button>
                </div>
                <div className="space-y-3">
                   {events.slice(0, 3).map(ev => (
                       <div key={ev.id} className="flex items-start gap-4 p-3 bg-gray-50 rounded-lg">
                           <div className="bg-white border border-gray-200 rounded-lg p-2 text-center min-w-[60px]">
                               <span className="block text-xs text-gray-500 uppercase font-bold">{new Date(ev.date).toLocaleString('default', { month: 'short' })}</span>
                               <span className="block text-xl font-bold text-gcp-blue">{new Date(ev.date).getDate()}</span>
                           </div>
                           <div>
                               <p className="font-semibold text-gray-800 text-sm">{ev.title}</p>
                               <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 mt-1 inline-block">{ev.category}</span>
                           </div>
                       </div>
                   ))}
                   {events.length === 0 && <p className="text-sm text-gray-400">No upcoming events.</p>}
                </div>
              </div>
            </div>

            <div className="space-y-6">
               <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 text-center">
                  <h3 className="font-bold text-gray-800 mb-4 text-left">Emergency Panel</h3>
                  <SOSButton user={user} onAlertSent={() => {}} />
               </div>

               <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                 <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Utensils className="w-4 h-4" /> Today's Menu ({todayMenu?.day})
                 </h3>
                 {todayMenu ? (
                     <div className="text-sm space-y-3">
                        <div className="flex justify-between items-start">
                            <span className="text-gray-500 flex items-center gap-1"><Sun className="w-3 h-3" /> Lunch</span> 
                            <span className="font-medium text-right max-w-[150px]">{todayMenu.lunch}</span>
                        </div>
                        <div className="flex justify-between items-start">
                            <span className="text-gray-500 flex items-center gap-1"><Coffee className="w-3 h-3" /> Snacks</span> 
                            <span className="font-medium text-right max-w-[150px]">{todayMenu.snacks}</span>
                        </div>
                        <div className="flex justify-between items-start">
                            <span className="text-gray-500 flex items-center gap-1"><Moon className="w-3 h-3" /> Dinner</span> 
                            <span className="font-medium text-right max-w-[150px]">{todayMenu.dinner}</span>
                        </div>
                     </div>
                 ) : (
                    <p className="text-gray-500 text-sm">Menu loading...</p>
                 )}
               </div>
            </div>
          </div>
        )}

        {activeTab === 'calendar' && (
            <div className="space-y-6">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                    <CalendarIcon className="w-6 h-6 text-gcp-blue" /> College & Hostel Calendar
                </h2>
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {events.map((ev) => (
                            <div key={ev.id} className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow bg-white flex flex-col relative overflow-hidden">
                                <div className={`absolute top-0 left-0 w-1 h-full ${
                                    ev.category === 'Academic' ? 'bg-blue-500' : 
                                    ev.category === 'Sports' ? 'bg-green-500' :
                                    ev.category === 'Hostel' ? 'bg-purple-500' : 'bg-red-500'
                                }`}></div>
                                
                                <div className="flex justify-between items-start mb-3 pl-3">
                                     <div className="bg-gray-100 rounded-lg p-2 text-center min-w-[50px]">
                                        <span className="block text-xs text-gray-500 font-bold uppercase">{new Date(ev.date).toLocaleString('default', { month: 'short' })}</span>
                                        <span className="block text-lg font-bold text-gray-800">{new Date(ev.date).getDate()}</span>
                                    </div>
                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                         ev.category === 'Academic' ? 'bg-blue-100 text-blue-700' : 
                                         ev.category === 'Sports' ? 'bg-green-100 text-green-700' :
                                         ev.category === 'Hostel' ? 'bg-purple-100 text-purple-700' : 'bg-red-100 text-red-700'
                                    }`}>
                                        {ev.category}
                                    </span>
                                </div>
                                <div className="pl-3">
                                    <h3 className="font-bold text-lg text-gray-800 mb-1">{ev.title}</h3>
                                    <p className="text-sm text-gray-600 leading-relaxed">{ev.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    {events.length === 0 && (
                        <div className="p-12 text-center text-gray-500">
                            No events scheduled currently.
                        </div>
                    )}
                </div>
            </div>
        )}

        {activeTab === 'noticeboard' && (
            <div className="space-y-6">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Megaphone className="w-6 h-6 text-gcp-blue" /> Digital Notice Board
                </h2>
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    {broadcasts.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            No notices available.
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {broadcasts.map((notice) => (
                                <div key={notice.id} className="p-6 hover:bg-gray-50 transition-colors">
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2">
                                            <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
                                                {notice.senderName}
                                            </span>
                                            {notice.language !== 'en' && (
                                                <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium">
                                                    Translated to {notice.language === 'kn' ? 'Kannada' : 'Malayalam'}
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-xs text-gray-400">
                                            {new Date(notice.timestamp).toLocaleDateString()} • {new Date(notice.timestamp).toLocaleTimeString()}
                                        </span>
                                    </div>
                                    <p className="text-gray-800 leading-relaxed text-lg">
                                        {notice.text}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        )}

        {activeTab === 'mess' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
                <Utensils className="w-6 h-6 text-gcp-blue" /> Weekly Mess Menu
            </h2>
            <div className="grid gap-6">
                {messMenu.map((dayMenu) => (
                    <div key={dayMenu.day} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">{dayMenu.day}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="bg-orange-50 p-4 rounded-lg">
                                <div className="flex items-center gap-2 text-orange-700 mb-2 font-medium">
                                    <Sunrise className="w-4 h-4" /> Breakfast
                                </div>
                                <p className="text-sm text-gray-700">{dayMenu.breakfast}</p>
                            </div>
                            <div className="bg-yellow-50 p-4 rounded-lg">
                                <div className="flex items-center gap-2 text-yellow-700 mb-2 font-medium">
                                    <Sun className="w-4 h-4" /> Lunch
                                </div>
                                <p className="text-sm text-gray-700">{dayMenu.lunch}</p>
                            </div>
                            <div className="bg-stone-50 p-4 rounded-lg">
                                <div className="flex items-center gap-2 text-stone-700 mb-2 font-medium">
                                    <Coffee className="w-4 h-4" /> Snacks
                                </div>
                                <p className="text-sm text-gray-700">{dayMenu.snacks}</p>
                            </div>
                            <div className="bg-indigo-50 p-4 rounded-lg">
                                <div className="flex items-center gap-2 text-indigo-700 mb-2 font-medium">
                                    <Moon className="w-4 h-4" /> Dinner
                                </div>
                                <p className="text-sm text-gray-700">{dayMenu.dinner}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
          </div>
        )}

        {activeTab === 'expenses' && (
          <div className="space-y-6">
             <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">My Expenses</h2>
                <button onClick={handleExpenseAdd} className="flex items-center gap-2 bg-gcp-blue text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                   <PlusCircle className="w-4 h-4" /> Add Quick Expense (₹120)
                </button>
             </div>

             <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 h-64">
                <h3 className="text-sm font-semibold text-gray-500 mb-4">Spending Trend</h3>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={expenses.length ? expenses : [{category: 'None', amount: 0}]}>
                        <XAxis dataKey="category" fontSize={12} />
                        <YAxis fontSize={12} />
                        <Tooltip />
                        <Bar dataKey="amount" fill="#4285F4" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
             </div>

             <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-gray-500">
                        <tr>
                            <th className="p-4">Date</th>
                            <th className="p-4">Category</th>
                            <th className="p-4">Description</th>
                            <th className="p-4 text-right">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {expenses.map(e => (
                            <tr key={e.id} className="border-t border-gray-100">
                                <td className="p-4">{e.date}</td>
                                <td className="p-4">{e.category}</td>
                                <td className="p-4">{e.description}</td>
                                <td className="p-4 text-right font-medium">₹{e.amount}</td>
                            </tr>
                        ))}
                         {expenses.length === 0 && (
                            <tr><td colSpan={4} className="p-8 text-center text-gray-400">No expenses recorded yet.</td></tr>
                        )}
                    </tbody>
                </table>
             </div>
          </div>
        )}

        {activeTab === 'complaints' && (
            <div className="max-w-2xl mx-auto space-y-8">
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <h2 className="text-xl font-bold mb-4">Raise a Complaint</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                            <select 
                                value={complaintType} 
                                onChange={(e) => setComplaintType(e.target.value as ComplaintType)}
                                className="w-full p-2 border border-gray-300 rounded-lg"
                            >
                                <option value={ComplaintType.GENERAL}>General (Cleanliness, Noise)</option>
                                <option value={ComplaintType.PERSONAL}>Personal (Roommate, Health)</option>
                                <option value={ComplaintType.MAINTENANCE}>Maintenance (Electric, Water)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                            <textarea 
                                value={complaintDesc}
                                onChange={(e) => setComplaintDesc(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg h-32" 
                                placeholder="Describe the issue in detail..."
                            ></textarea>
                        </div>
                        <button 
                            onClick={handleComplaintSubmit}
                            className="w-full bg-black text-white py-2 rounded-lg hover:bg-gray-800"
                        >
                            Submit Complaint
                        </button>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};
