
import { User, UserRole, SOSAlert, Complaint, BroadcastMessage, Expense, ComplaintType, MessMenu, CalendarEvent, EventCategory } from '../types';

// In-memory "Database"
let users: User[] = [
  { id: '1', name: 'Rahul Sharma', roomNumber: '101', role: UserRole.STUDENT },
  { id: '2', name: 'Aditi Rao', roomNumber: '102', role: UserRole.STUDENT },
  { id: '3', name: 'Arjun Nair', roomNumber: '201', role: UserRole.STUDENT },
  { id: 'admin', name: 'Hostel Warden', roomNumber: 'Office', role: UserRole.ADMIN },
];

let sosAlerts: SOSAlert[] = [];
let complaints: Complaint[] = [
  { id: 'c1', userId: '2', userName: 'Aditi Rao', roomNumber: '102', type: ComplaintType.MAINTENANCE, description: 'Fan not working', status: 'PENDING', timestamp: Date.now() - 86400000 }
];
let broadcasts: BroadcastMessage[] = [];
let expenses: Record<string, Expense[]> = {
  '1': [
    { id: 'e1', category: 'Food', amount: 150, date: '2023-10-25', description: 'Lunch' },
    { id: 'e2', category: 'Stationery', amount: 50, date: '2023-10-26', description: 'Notebooks' },
    { id: 'e3', category: 'Food', amount: 200, date: '2023-10-27', description: 'Dinner treat' },
  ]
};

let weeklyMenu: MessMenu[] = [
  { day: 'Monday', breakfast: 'Idli, Vada, Sambar', lunch: 'Rice, Sambar, Cabbage Poriyal', snacks: 'Tea, Biscuits', dinner: 'Chapati, Dal Fry, Rice' },
  { day: 'Tuesday', breakfast: 'Pongal, Chutney', lunch: 'Lemon Rice, Potato Fry, Curd', snacks: 'Coffee, Bajji', dinner: 'Rice, Rasam, Egg Curry' },
  { day: 'Wednesday', breakfast: 'Dosa, Sambar', lunch: 'Rice, Karakozhambu, Kootu', snacks: 'Tea, Sundal', dinner: 'Fried Rice, Gobi Manchurian' },
  { day: 'Thursday', breakfast: 'Poori, Masala', lunch: 'Rice, Sambar, Aviyal', snacks: 'Coffee, Cake', dinner: 'Phulka, Aloo Gobi, Rice' },
  { day: 'Friday', breakfast: 'Rava Upma, Chutney', lunch: 'Variety Rice, Chips, Curd', snacks: 'Tea, Samosa', dinner: 'Rice, Sambar, Beans Fry' },
  { day: 'Saturday', breakfast: 'Chapati, Kurma', lunch: 'Rice, More Kuzhambu, Potato', snacks: 'Coffee, Puff', dinner: 'Variety Rice, Omelette' },
  { day: 'Sunday', breakfast: 'Bread, Jam, Omelette', lunch: 'Biryani, Raitha, Chicken/Paneer', snacks: 'Tea, Cutlet', dinner: 'Chapati, Peas Masala' },
];

let events: CalendarEvent[] = [
  { id: 'ev1', title: 'Mid-Semester Exams', date: '2023-11-15', description: 'Exams for all branches start.', category: 'Academic' },
  { id: 'ev2', title: 'Diwali Night', date: '2023-11-12', description: 'Special dinner and DJ night.', category: 'Hostel' },
  { id: 'ev3', title: 'Inter-Hostel Cricket', date: '2023-11-20', description: 'Final match at the main ground.', category: 'Sports' },
  { id: 'ev4', title: 'Guest Lecture: AI', date: '2023-11-18', description: 'Lecture by Industry Expert.', category: 'Academic' },
];

// API Simulation
export const MockBackend = {
  login: async (name: string, roomNumber: string, role: UserRole, password?: string): Promise<User> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (role === UserRole.ADMIN) {
      if (password !== 'admin123') {
        throw new Error("Invalid password");
      }
    }

    const existingUser = users.find(u => u.name === name && u.roomNumber === roomNumber && u.role === role);
    if (existingUser) return existingUser;

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      roomNumber,
      role
    };
    users.push(newUser);
    return newUser;
  },

  triggerSOS: async (user: User, details: string = "Medical Emergency"): Promise<SOSAlert> => {
    const alert: SOSAlert = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      userName: user.name,
      roomNumber: user.roomNumber,
      timestamp: Date.now(),
      resolved: false,
      details
    };
    sosAlerts.unshift(alert); // Add to top
    return alert;
  },

  getSOSAlerts: async (): Promise<SOSAlert[]> => {
    return [...sosAlerts];
  },

  resolveSOS: async (id: string) => {
    sosAlerts = sosAlerts.map(a => a.id === id ? { ...a, resolved: true } : a);
  },

  createComplaint: async (user: User, type: ComplaintType, description: string): Promise<Complaint> => {
    const complaint: Complaint = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      userName: user.name,
      roomNumber: user.roomNumber,
      type,
      description,
      status: 'PENDING',
      timestamp: Date.now()
    };
    complaints.unshift(complaint);
    return complaint;
  },

  getComplaints: async (userId?: string): Promise<Complaint[]> => {
    if (userId) return complaints.filter(c => c.userId === userId);
    return [...complaints];
  },

  sendBroadcast: async (text: string, language: string, senderName: string): Promise<BroadcastMessage> => {
    const msg: BroadcastMessage = {
      id: Math.random().toString(36).substr(2, 9),
      text,
      language,
      timestamp: Date.now(),
      senderName
    };
    broadcasts.unshift(msg);
    return msg;
  },

  getBroadcasts: async (): Promise<BroadcastMessage[]> => {
    return [...broadcasts];
  },

  getExpenses: async (userId: string): Promise<Expense[]> => {
    return expenses[userId] || [];
  },

  logExpense: async (userId: string, category: string, amount: number, description: string): Promise<Expense> => {
    if (!expenses[userId]) expenses[userId] = [];
    const expense: Expense = {
      id: Math.random().toString(36).substr(2, 9),
      category,
      amount,
      date: new Date().toISOString().split('T')[0],
      description
    };
    expenses[userId].push(expense);
    return expense;
  },

  getWeeklyMenu: async (): Promise<MessMenu[]> => {
    return [...weeklyMenu];
  },

  updateMessMenu: async (newMenu: MessMenu[]): Promise<void> => {
    weeklyMenu = newMenu;
  },

  getEvents: async (): Promise<CalendarEvent[]> => {
    return [...events].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  },

  addEvent: async (title: string, date: string, category: EventCategory, description: string): Promise<CalendarEvent> => {
    const newEvent: CalendarEvent = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      date,
      category,
      description
    };
    events.push(newEvent);
    return newEvent;
  },

  deleteEvent: async (id: string): Promise<void> => {
    events = events.filter(e => e.id !== id);
  }
};
