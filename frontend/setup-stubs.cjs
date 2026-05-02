const fs = require('fs');
const path = require('path');

const stub = (name) => `export default function ${name.replace(/[^a-zA-Z0-9]/g, '')}() {
  return (
    <div className="flex items-center justify-center min-h-[60vh] text-gray-400 text-sm">
      🚧 ${name} — Coming in Level 5
    </div>
  );
}`;

const pages = [
  { path: 'src/pages/ChatPage.jsx', name: 'Chat Page' },
  { path: 'src/pages/ElectionsPage.jsx', name: 'Elections Page' },
  { path: 'src/pages/ElectionDetailPage.jsx', name: 'Election Detail Page' },
  { path: 'src/pages/VotingGuidePage.jsx', name: 'Voting Guide Page' },
  { path: 'src/pages/PollingMapPage.jsx', name: 'Polling Map Page' },
  { path: 'src/pages/ProfilePage.jsx', name: 'Profile Page' },
  { path: 'src/pages/admin/AdminLayout.jsx', content: `import { Outlet } from "react-router-dom";
export default function AdminLayout() { 
  return (
    <div>
      <h2 className="p-4 bg-amber-900/30 text-amber-500 font-bold border-b border-amber-900/50">Admin Area</h2>
      <Outlet />
    </div>
  ); 
}` },
  { path: 'src/pages/admin/AdminDashboard.jsx', name: 'Admin Dashboard' },
  { path: 'src/pages/admin/AdminUsers.jsx', name: 'Admin Users' },
  { path: 'src/pages/admin/AdminElections.jsx', name: 'Admin Elections' },
  { path: 'src/pages/admin/AdminAnalytics.jsx', name: 'Admin Analytics' }
];

pages.forEach(p => {
  const fullPath = path.join(__dirname, p.path);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fullPath, p.content || stub(p.name));
});
console.log('Stubs created successfully.');
