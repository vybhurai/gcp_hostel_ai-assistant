
import React, { useState, useEffect } from 'react';
import { User, SOSAlert, Complaint, MessMenu, CalendarEvent, EventCategory } from '../types';
import { MockBackend } from '../services/mockBackend';
import { AdminBroadcast } from '../components/AdminBroadcast';
import { Bell, Check, ShieldAlert, Utensils, X, Save, Edit2, Loader2, Calendar, Trash2, Plus } from 'lucide-react';

interface AdminDashboardProps {
  user: User;
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, onLogout }) => {
  const [sosAlerts, setSosAlerts] = useState<SOSAlert[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [messMenu, setMessMenu] = useState<MessMenu[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isMenuModalOpen, setIsMenuModalOpen] = useState(false);
  const [isSavingMenu, setIsSavingMenu] = useState(false);
  
  // New Event Form State
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDate, setNewEventDate] = useState('');
  const [newEventCategory, setNewEventCategory] = useState<EventCategory>('Academic');
  const [newEventDesc, setNewEventDesc] = useState('');

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 3000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    const s = await MockBackend.getSOSAlerts();
    const c = await MockBackend.getComplaints();
    const ev = await MockBackend.getEvents();
    // Only load menu if modal is not open to avoid overwriting edits
    if (!isMenuModalOpen) {
       const m = await MockBackend.getWeeklyMenu();
       setMessMenu(m);
    }
    setSosAlerts(s);
    setComplaints(c);
    setEvents(ev);
  };

  const resolveSOS = async (id: string) => {
    await MockBackend.resolveSOS(id);
    loadData();
  };

  const handleMenuChange = (index: number, field: keyof MessMenu, value: string) => {
    const newMenu = [...messMenu];
    newMenu[index] = { ...newMenu[index], [field]: value };
    setMessMenu(newMenu);
  };

  const saveMenu = async () => {
    setIsSavingMenu(true);
    await MockBackend.updateMessMenu(messMenu);
    setIsSavingMenu(false);
    setIsMenuModalOpen(false);
    alert("Mess menu updated successfully!");
  };

  const handleAddEvent = async () => {
    if (!newEventTitle || !newEventDate || !newEventDesc) return;
    await MockBackend.addEvent(newEventTitle, newEventDate, newEventCategory, newEventDesc);
    setNewEventTitle('');
    setNewEventDate('');
    setNewEventDesc('');
    loadData();
  };

  const handleDeleteEvent = async (id: string) => {
    await MockBackend.deleteEvent(id);
    loadData();
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm">
          <h1 className="text-2xl font-bold text-gray-800">Admin Console</h1>
          <div className="flex items-center gap-4">
             <span className="text-sm text-gray-500">Logged in as {user.name}</span>
             <button onClick={onLogout} className="text-sm text-red-600 font-medium">Logout</button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Critical Alerts */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* SOS Feed */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-red-100">
               <h2 className="text-lg font-bold text-red-600 mb-4 flex items-center gap-2">
                 <ShieldAlert className="w-5 h-5" /> Emergency SOS Feed
               </h2>
               <div className="space-y-3">
                 {sosAlerts.filter(a => !a.resolved).length === 0 && (
                    <p className="text-gray-400 text-sm italic">No active emergencies.</p>
                 )}
                 {sosAlerts.map(alert => (
                   <div key={alert.id} className={`p-4 rounded-lg border ${alert.resolved ? 'bg-gray-50 border-gray-200 opacity-75' : 'bg-red-50 border-red-200 animate-pulse-slow'}`}>
                      <div className="flex justify-between items-start">
                        <div>
                           <p className="font-bold text-gray-900">{alert.userName} (Room {alert.roomNumber})</p>
                           <p className="text-sm text-gray-600">{new Date(alert.timestamp).toLocaleTimeString()}</p>
                           <p className="text-red-600 text-sm font-medium mt-1">{alert.details}</p>
                        </div>
                        {!alert.resolved && (
                          <button 
                            onClick={() => resolveSOS(alert.id)}
                            className="bg-white border border-gray-300 px-3 py-1 rounded text-sm hover:bg-gray-50 flex items-center gap-1"
                          >
                            <Check className="w-4 h-4" /> Resolve
                          </button>
                        )}
                         {alert.resolved && <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Resolved</span>}
                      </div>
                   </div>
                 ))}
               </div>
            </div>

            {/* Complaints List */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
               <h2 className="text-lg font-bold text-gray-800 mb-4">Recent Complaints</h2>
               <div className="space-y-4">
                 {complaints.slice(0, 5).map(c => (
                   <div key={c.id} className="border-b border-gray-100 pb-3 last:border-0">
                      <div className="flex justify-between">
                         <span className={`text-xs px-2 py-0.5 rounded-full ${c.type === 'Maintenance' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                           {c.type}
                         </span>
                         <span className="text-xs text-gray-400">{new Date(c.timestamp).toLocaleDateString()}</span>
                      </div>
                      <p className="font-medium text-gray-800 mt-1">{c.userName} - Room {c.roomNumber}</p>
                      <p className="text-sm text-gray-600">{c.description}</p>
                   </div>
                 ))}
               </div>
            </div>

          </div>

          {/* Right Column: Actions */}
          <div className="space-y-6">
             <AdminBroadcast />
             
             {/* Event Management Widget */}
             <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-gcp-blue" /> Event Manager
                </h3>
                <div className="space-y-4">
                    <div className="space-y-2">
                        <input 
                            type="text" 
                            placeholder="Event Title" 
                            value={newEventTitle}
                            onChange={e => setNewEventTitle(e.target.value)}
                            className="w-full text-sm p-2 border border-gray-300 rounded"
                        />
                        <div className="flex gap-2">
                            <input 
                                type="date" 
                                value={newEventDate}
                                onChange={e => setNewEventDate(e.target.value)}
                                className="w-1/2 text-sm p-2 border border-gray-300 rounded"
                            />
                            <select 
                                value={newEventCategory}
                                onChange={e => setNewEventCategory(e.target.value as EventCategory)}
                                className="w-1/2 text-sm p-2 border border-gray-300 rounded"
                            >
                                <option value="Academic">Academic</option>
                                <option value="Hostel">Hostel</option>
                                <option value="Sports">Sports</option>
                                <option value="Holiday">Holiday</option>
                            </select>
                        </div>
                        <input 
                            type="text" 
                            placeholder="Short Description" 
                            value={newEventDesc}
                            onChange={e => setNewEventDesc(e.target.value)}
                            className="w-full text-sm p-2 border border-gray-300 rounded"
                        />
                        <button 
                            onClick={handleAddEvent}
                            disabled={!newEventTitle || !newEventDate}
                            className="w-full bg-black text-white py-1.5 rounded text-sm hover:bg-gray-800 disabled:opacity-50 flex items-center justify-center gap-1"
                        >
                            <Plus className="w-4 h-4" /> Add Event
                        </button>
                    </div>

                    <div className="border-t pt-4">
                        <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Upcoming Events</h4>
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                            {events.map(ev => (
                                <div key={ev.id} className="flex justify-between items-center bg-gray-50 p-2 rounded border border-gray-100 text-sm">
                                    <div className="overflow-hidden">
                                        <p className="font-medium truncate">{ev.title}</p>
                                        <p className="text-xs text-gray-500">{ev.date}</p>
                                    </div>
                                    <button onClick={() => handleDeleteEvent(ev.id)} className="text-red-400 hover:text-red-600">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
             </div>

             <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h3 className="font-semibold text-gray-800 mb-4">Management</h3>
                <div className="space-y-3">
                   <button 
                      onClick={() => setIsMenuModalOpen(true)}
                      className="w-full flex items-center justify-between p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                   >
                      <div className="flex items-center gap-2">
                        <Utensils className="w-4 h-4" />
                        <span>Manage Mess Menu</span>
                      </div>
                      <Edit2 className="w-4 h-4 opacity-50" />
                   </button>
                   
                   <div className="grid grid-cols-2 gap-4 mt-4">
                      <div className="p-3 bg-gray-50 rounded-lg text-center">
                          <p className="text-2xl font-bold text-gray-800">98%</p>
                          <p className="text-xs text-gray-500">Occupancy</p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg text-center">
                          <p className="text-2xl font-bold text-gray-800">12</p>
                          <p className="text-xs text-gray-500">Requests</p>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* Mess Menu Editor Modal */}
      {isMenuModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center p-6 border-b border-gray-100">
                    <h2 className="text-xl font-bold flex items-center gap-2 text-gray-800">
                        <Utensils className="w-5 h-5 text-gcp-blue" /> Update Mess Menu
                    </h2>
                    <button onClick={() => setIsMenuModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                
                <div className="overflow-y-auto p-6 flex-1 space-y-6">
                    {messMenu.map((dayMenu, index) => (
                        <div key={dayMenu.day} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                            <h3 className="font-bold text-gray-700 mb-3">{dayMenu.day}</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Breakfast</label>
                                    <input 
                                        type="text" 
                                        value={dayMenu.breakfast} 
                                        onChange={(e) => handleMenuChange(index, 'breakfast', e.target.value)}
                                        className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-gcp-blue outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Lunch</label>
                                    <input 
                                        type="text" 
                                        value={dayMenu.lunch} 
                                        onChange={(e) => handleMenuChange(index, 'lunch', e.target.value)}
                                        className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-gcp-blue outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Snacks</label>
                                    <input 
                                        type="text" 
                                        value={dayMenu.snacks} 
                                        onChange={(e) => handleMenuChange(index, 'snacks', e.target.value)}
                                        className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-gcp-blue outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Dinner</label>
                                    <input 
                                        type="text" 
                                        value={dayMenu.dinner} 
                                        onChange={(e) => handleMenuChange(index, 'dinner', e.target.value)}
                                        className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-gcp-blue outline-none"
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="p-6 border-t border-gray-100 flex justify-end gap-3 bg-gray-50 rounded-b-xl">
                    <button 
                        onClick={() => setIsMenuModalOpen(false)}
                        className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={saveMenu}
                        disabled={isSavingMenu}
                        className="px-4 py-2 bg-gcp-blue text-white rounded-lg hover:bg-blue-600 flex items-center gap-2"
                    >
                        {isSavingMenu ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};
