import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, AreaChart, Area, ScatterChart, Scatter, ZAxis
} from 'recharts';
import { Calendar, Globe, Clock, Hash, Users, Timer } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/Card';
import { Button } from '@components/ui/Button';

// Mock Data
const MOCK_DATA = {
  topics: [
    { text: 'Mail-in Voting', count: 1240 },
    { text: 'Registration Deadline', count: 980 },
    { text: 'Polling Location', count: 850 },
    { text: 'Voter ID Requirements', count: 720 },
    { text: 'Early Voting', count: 650 },
    { text: 'Absentee Ballot', count: 540 }
  ],
  retention: Array.from({length: 10}, (_, i) => ({
    week: `Week ${i+1}`,
    new: Math.floor(Math.random() * 400) + 100,
    returning: Math.floor(Math.random() * 800) + 300
  })),
  heatmap: [
    // Simple mock of day/hour scatter (X: hour, Y: day, Z: count for size)
    { hour: 8, day: 1, value: 50 }, { hour: 12, day: 1, value: 120 }, { hour: 18, day: 1, value: 200 },
    { hour: 9, day: 2, value: 60 }, { hour: 13, day: 2, value: 150 }, { hour: 19, day: 2, value: 180 },
    { hour: 10, day: 3, value: 80 }, { hour: 14, day: 3, value: 110 }, { hour: 20, day: 3, value: 160 },
    { hour: 11, day: 4, value: 90 }, { hour: 15, day: 4, value: 130 }, { hour: 21, day: 4, value: 140 },
  ],
  countries: [
    { name: 'United States', queries: 15420 },
    { name: 'India', queries: 12100 },
    { name: 'United Kingdom', queries: 8400 },
    { name: 'Brazil', queries: 5200 },
    { name: 'France', queries: 3100 },
  ]
};

export default function AdminAnalytics() {
  const [timeRange, setTimeRange] = useState('30d');

  const DAYS_MAP = { 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat', 7: 'Sun' };

  return (
    <div className="space-y-6">
      
      {/* ── Header & Time Range Selector ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-midnight-500 p-4 rounded-2xl shadow-sm border border-parchment-300 dark:border-midnight-200/20">
        <div className="flex items-center gap-3 text-navy-500 dark:text-white">
          <Calendar size={20} className="text-gold-500" />
          <h2 className="heading-sm">Analytics & Insights</h2>
        </div>
        
        <div className="flex bg-gray-100 dark:bg-midnight-400 p-1 rounded-xl">
          {['7d', '30d', '90d'].map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                timeRange === range 
                  ? 'bg-white dark:bg-midnight-500 text-navy-600 dark:text-white shadow-sm' 
                  : 'text-gray-500 hover:text-navy-500 dark:hover:text-gray-300'
              }`}
            >
              Last {range}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* ── Quick KPI Cards ── */}
        <Card className="bg-navy-600 text-white border-none shadow-navy relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10"><Timer size={80} /></div>
          <CardContent className="p-6 relative z-10">
            <p className="text-navy-200 text-sm font-semibold uppercase tracking-wider mb-2">Avg Session Length</p>
            <h3 className="text-4xl font-display font-bold">4m 12s</h3>
            <p className="text-sage-400 text-sm mt-2 flex items-center gap-1">↑ 12% vs previous period</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gold-500 text-white border-none shadow-gold relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10"><Users size={80} /></div>
          <CardContent className="p-6 relative z-10">
            <p className="text-gold-100 text-sm font-semibold uppercase tracking-wider mb-2">Completion Rate</p>
            <h3 className="text-4xl font-display font-bold">68%</h3>
            <p className="text-white/80 text-sm mt-2">Users who finish their checklist</p>
          </CardContent>
        </Card>

        {/* ── Popular Topics (Ranked List) ── */}
        <Card className="lg:row-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Hash size={18} className="text-gold-500"/> Top Chat Topics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {MOCK_DATA.topics.map((topic, i) => (
                <div key={topic.text} className="relative">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-semibold text-navy-600 dark:text-gray-200">{i+1}. {topic.text}</span>
                    <span className="text-gray-500">{topic.count}</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 dark:bg-midnight-400 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-navy-500 dark:bg-gold-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${(topic.count / MOCK_DATA.topics[0].count) * 100}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* ── User Retention ── */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>User Retention (New vs Returning)</CardTitle>
          </CardHeader>
          <CardContent className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_DATA.retention} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorReturning" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0A2342" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#0A2342" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorNew" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C9A84C" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#C9A84C" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                <Area type="monotone" dataKey="returning" stroke="#0A2342" fillOpacity={1} fill="url(#colorReturning)" />
                <Area type="monotone" dataKey="new" stroke="#C9A84C" fillOpacity={1} fill="url(#colorNew)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* ── Queries by Country ── */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Globe size={18} className="text-navy-400"/> Queries by Country</CardTitle>
          </CardHeader>
          <CardContent className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MOCK_DATA.countries} layout="vertical" margin={{ top: 0, right: 30, left: 40, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#4b5563', fontWeight: 600 }} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="queries" fill="#2D6A4F" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* ── Peak Usage Heatmap (Scatter Mock) ── */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Clock size={18} className="text-ember-500"/> Peak Usage Hours</CardTitle>
          </CardHeader>
          <CardContent className="h-[250px]">
             <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: -20 }}>
                <XAxis type="number" dataKey="hour" name="Hour" unit=":00" domain={[0, 24]} tickCount={7} axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                <YAxis type="number" dataKey="day" name="Day" domain={[1, 7]} tickFormatter={val => DAYS_MAP[val]} axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                <ZAxis type="number" dataKey="value" range={[50, 400]} name="Volume" />
                <Tooltip cursor={{strokeDasharray: '3 3'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                <Scatter name="Queries" data={MOCK_DATA.heatmap} fill="#E76F51" />
              </ScatterChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}