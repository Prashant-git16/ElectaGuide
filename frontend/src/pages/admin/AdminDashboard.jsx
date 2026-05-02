import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, MessageSquare, Vote, Activity, 
  Database, Server, ShieldCheck, Globe
} from 'lucide-react';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';

import { adminService } from '@services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/Card';
import { Skeleton } from '@components/ui/Skeleton';
import { Badge } from '@components/ui/Badge';

const COLORS = ['#C9A84C', '#0A2342', '#2D6A4F', '#E76F51'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real app, this would fetch from /api/admin/dashboard
    // For now, we mock the comprehensive response requested in the prompt
    setTimeout(() => {
      setData({
        stats: {
          totalUsers: 12450,
          activeToday: 1420,
          totalChats: 45600,
          messagesToday: 3200,
          electionsInDB: 185,
          countriesCovered: 42
        },
        userGrowth: Array.from({length: 14}, (_, i) => ({ 
          date: new Date(Date.now() - (13-i)*86400000).toLocaleDateString(undefined, {month:'short', day:'numeric'}), 
          users: Math.floor(Math.random() * 500) + 100 
        })),
        chatVolume: Array.from({length: 14}, (_, i) => ({ 
          date: new Date(Date.now() - (13-i)*86400000).toLocaleDateString(undefined, {month:'short', day:'numeric'}), 
          messages: Math.floor(Math.random() * 2000) + 500 
        })),
        electionTypes: [
          { name: 'General', value: 85 },
          { name: 'Local', value: 65 },
          { name: 'Primary', value: 25 },
          { name: 'Referendum', value: 10 }
        ],
        recentActivity: [
          { id: 1, action: 'User Registered', details: 'john.doe@example.com', time: '2 mins ago', type: 'user' },
          { id: 2, action: 'Election Added', details: 'UK General Election 2024', time: '15 mins ago', type: 'election' },
          { id: 3, action: 'Chat Session', details: 'User queried about Mail-in voting in CA', time: '1 hr ago', type: 'chat' },
          { id: 4, action: 'User Registered', details: 'sarah.m@example.com', time: '2 hrs ago', type: 'user' },
          { id: 5, action: 'System Backup', details: 'Automated DB Snapshot completed', time: '4 hrs ago', type: 'system' },
        ]
      });
      setLoading(false);
    }, 1000);
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-[300px]" />
          <Skeleton className="h-[300px]" />
        </div>
      </div>
    );
  }

  const { stats, userGrowth, chatVolume, electionTypes, recentActivity } = data;

  const StatCard = ({ title, value, icon: Icon, trend }) => (
    <Card className="bg-white dark:bg-midnight-500 border border-parchment-300 dark:border-midnight-200/20 shadow-sm">
      <CardContent className="p-5 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-navy-500 dark:text-white">{value.toLocaleString()}</h3>
        </div>
        <div className="w-12 h-12 rounded-xl bg-parchment-100 dark:bg-midnight-200/20 flex items-center justify-center text-gold-500">
          <Icon size={24} />
        </div>
      </CardContent>
    </Card>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* ── Stats Row ── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard title="Total Users" value={stats.totalUsers} icon={Users} />
        <StatCard title="Active Today" value={stats.activeToday} icon={Activity} />
        <StatCard title="Total Chats" value={stats.totalChats} icon={MessageSquare} />
        <StatCard title="Msgs Today" value={stats.messagesToday} icon={MessageSquare} />
        <StatCard title="Elections" value={stats.electionsInDB} icon={Vote} />
        <StatCard title="Countries" value={stats.countriesCovered} icon={Globe} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* ── User Growth Chart ── */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>User Growth (14 Days)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={userGrowth} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  itemStyle={{ color: '#0A2342', fontWeight: 'bold' }}
                />
                <Line type="monotone" dataKey="users" stroke="#0A2342" strokeWidth={3} dot={{ r: 4, fill: '#0A2342' }} activeDot={{ r: 6, fill: '#C9A84C', stroke: '#fff', strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* ── Election Types Pie Chart ── */}
        <Card>
          <CardHeader>
            <CardTitle>Election Types</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={electionTypes}
                  cx="50%" cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {electionTypes.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Legend overlay */}
            <div className="absolute bottom-4 left-0 right-0 flex flex-wrap justify-center gap-x-4 gap-y-2 px-4">
              {electionTypes.map((type, idx) => (
                <div key={type.name} className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                  {type.name}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* ── Chat Volume Bar Chart ── */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Chat Volume (Messages / Day)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chatVolume} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                <Tooltip 
                  cursor={{ fill: 'rgba(201, 168, 76, 0.1)' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  itemStyle={{ color: '#C9A84C', fontWeight: 'bold' }}
                />
                <Bar dataKey="messages" fill="#C9A84C" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* ── Recent Activity Feed ── */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Activity Feed</CardTitle>
            <div className="flex items-center gap-2 text-xs text-sage-500 font-semibold bg-sage-50 px-2 py-1 rounded">
              <span className="w-1.5 h-1.5 rounded-full bg-sage-500 animate-pulse" /> Live
            </div>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            {recentActivity.map(act => (
              <div key={act.id} className="flex gap-3">
                <div className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${
                  act.type === 'user' ? 'bg-gold-500' : 
                  act.type === 'election' ? 'bg-navy-500' : 
                  act.type === 'chat' ? 'bg-sage-500' : 'bg-gray-400'
                }`} />
                <div>
                  <p className="text-sm font-semibold text-navy-600 dark:text-white leading-tight">
                    {act.action}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5 truncate max-w-[200px]">{act.details}</p>
                  <span className="text-[10px] text-gray-400 font-medium">{act.time}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* ── System Health Row ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-midnight-500 rounded-xl p-4 border border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Database size={18} className="text-gray-400" />
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">MongoDB Atlas</span>
          </div>
          <Badge variant="sage" className="animate-pulse">Connected</Badge>
        </div>
        <div className="bg-white dark:bg-midnight-500 rounded-xl p-4 border border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Server size={18} className="text-gray-400" />
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">Gemini API</span>
          </div>
          <Badge variant="sage">24ms ping</Badge>
        </div>
        <div className="bg-white dark:bg-midnight-500 rounded-xl p-4 border border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck size={18} className="text-gray-400" />
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">Last Backup</span>
          </div>
          <span className="text-xs text-gray-500 font-mono">Today, 03:00 AM</span>
        </div>
      </div>

    </motion.div>
  );
}