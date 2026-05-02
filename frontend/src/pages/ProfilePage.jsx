import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  User, Settings, Bell, Bookmark, Trash2, 
  Moon, Sun, Globe, CheckCircle2, AlertTriangle
} from 'lucide-react';
import toast from 'react-hot-toast';

import useAuthStore from '@store/authStore';
import useUiStore from '@store/uiStore';
import { api, userService, electionService } from '@services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/Card';
import { Button } from '@components/ui/Button';
import { Modal } from '@components/ui/Modal';
import { ElectionCard } from '@components/ui/ElectionCard';
import { EmptyState } from '@components/ui/EmptyState';

export default function ProfilePage() {
  const queryClient = useQueryClient();
  const { user, setUser, logout } = useAuthStore();
  const { isDarkMode, toggleTheme } = useUiStore();
  
  const [activeTab, setActiveTab] = useState('general');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    name: user?.name || '',
    country: user?.preferences?.country || '',
    language: user?.preferences?.language || 'English',
    notifications: user?.preferences?.notifications ?? true
  });

  // Fetch Saved Elections
  const { data: savedElections, isLoading: loadingElections } = useQuery({
    queryKey: ['savedElections'],
    queryFn: async () => {
      // In a real scenario, this endpoint returns populated election objects
      const res = await api.get('/users/dashboard');
      return res.data.data.savedElections; // Assuming this includes full election data for display
    },
    enabled: activeTab === 'bookmarks'
  });

  const updateProfileMutation = useMutation({
    mutationFn: (data) => userService.updatePreferences(data),
    onSuccess: (res) => {
      setUser(res.data.data);
      toast.success('Profile updated successfully');
    }
  });

  const deleteAccountMutation = useMutation({
    mutationFn: () => api.delete('/users/account'),
    onSuccess: () => {
      toast.success('Account deleted');
      logout();
    }
  });

  const removeBookmarkMutation = useMutation({
    mutationFn: (electionId) => userService.unsaveElection(electionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedElections'] });
      toast.success('Removed from saved elections');
    }
  });

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfileMutation.mutate({
      country: formData.country,
      language: formData.language,
      notifications: formData.notifications
    });
    // If name changed, would need a separate endpoint or handled in the same one
  };

  const handleDeleteAccount = () => {
    deleteAccountMutation.mutate();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      
      {/* ── Page Header ── */}
      <div>
        <h1 className="heading-lg text-navy-500 dark:text-white mb-2">Account Settings</h1>
        <p className="text-gray-500 dark:text-gray-400">Manage your profile, preferences, and saved civic data.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* ── Sidebar Navigation ── */}
        <div className="md:col-span-1 space-y-2">
          <button
            onClick={() => setActiveTab('general')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'general' 
                ? 'bg-navy-500 text-white shadow-md' 
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-midnight-400'
            }`}
          >
            <User size={18} /> General
          </button>
          <button
            onClick={() => setActiveTab('preferences')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'preferences' 
                ? 'bg-navy-500 text-white shadow-md' 
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-midnight-400'
            }`}
          >
            <Settings size={18} /> Preferences
          </button>
          <button
            onClick={() => setActiveTab('bookmarks')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'bookmarks' 
                ? 'bg-navy-500 text-white shadow-md' 
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-midnight-400'
            }`}
          >
            <Bookmark size={18} /> Saved Elections
          </button>
          <button
            onClick={() => setActiveTab('danger')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'danger' 
                ? 'bg-ember-500 text-white shadow-md' 
                : 'text-ember-600 dark:text-ember-500 hover:bg-ember-50 dark:hover:bg-ember-900/20'
            }`}
          >
            <AlertTriangle size={18} /> Danger Zone
          </button>
        </div>

        {/* ── Main Content Area ── */}
        <div className="md:col-span-3">
          
          {/* General Tab */}
          {activeTab === 'general' && (
            <div className="space-y-6 animate-fade-in-up">
              <Card>
                <CardHeader>
                  <CardTitle>Public Profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  
                  <div className="flex items-center gap-6">
                    <div className="relative">
                      {user?.avatar ? (
                        <img src={user.avatar} alt="Avatar" className="w-24 h-24 rounded-full border-4 border-parchment-200 dark:border-midnight-400 object-cover" />
                      ) : (
                        <div className="w-24 h-24 rounded-full bg-navy-100 dark:bg-midnight-400 flex items-center justify-center text-4xl font-display font-bold text-navy-500 dark:text-gray-300 border-4 border-parchment-200 dark:border-midnight-300">
                          {user?.name?.[0] || 'U'}
                        </div>
                      )}
                      <button className="absolute bottom-0 right-0 bg-gold-500 text-white p-1.5 rounded-full shadow-md hover:bg-gold-600 transition-colors">
                        <Edit size={14} className="lucide-edit" />
                      </button>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-navy-500 dark:text-white">Profile Picture</h3>
                      <p className="text-sm text-gray-500">Update your avatar (currently synced with Google).</p>
                    </div>
                  </div>

                  <form onSubmit={handleSaveProfile} className="space-y-4 max-w-md pt-4 border-t border-gray-100 dark:border-gray-800">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Display Name</label>
                      <input 
                        type="text" 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full p-2.5 bg-gray-50 dark:bg-midnight-400 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-gold-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
                      <input 
                        type="email" 
                        value={user?.email || ''}
                        disabled
                        className="w-full p-2.5 bg-gray-100 dark:bg-midnight-300 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-500 cursor-not-allowed"
                      />
                      <p className="text-xs text-gray-400 mt-1">Email is linked to your Google account and cannot be changed.</p>
                    </div>
                    <Button type="submit" variant="primary" isLoading={updateProfileMutation.isPending} className="mt-4">
                      Save Changes
                    </Button>
                  </form>

                </CardContent>
              </Card>
            </div>
          )}

          {/* Preferences Tab */}
          {activeTab === 'preferences' && (
            <div className="space-y-6 animate-fade-in-up">
              <Card>
                <CardHeader>
                  <CardTitle>App Preferences</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  
                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-midnight-400/50 rounded-xl border border-gray-100 dark:border-gray-800">
                    <div>
                      <h4 className="font-semibold text-navy-500 dark:text-white flex items-center gap-2">
                        {isDarkMode ? <Moon size={18} className="text-gold-500"/> : <Sun size={18} className="text-gold-500"/>} 
                        Appearance
                      </h4>
                      <p className="text-sm text-gray-500">Toggle between Light and Dark mode.</p>
                    </div>
                    <button 
                      onClick={toggleTheme}
                      className={`w-14 h-8 rounded-full p-1 transition-colors ${isDarkMode ? 'bg-gold-500' : 'bg-gray-300'} relative`}
                    >
                      <div className={`w-6 h-6 bg-white rounded-full shadow-md transform transition-transform ${isDarkMode ? 'translate-x-6' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  <form onSubmit={handleSaveProfile} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Preferred Country</label>
                        <div className="relative">
                          <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                          <input 
                            type="text" 
                            value={formData.country}
                            onChange={(e) => setFormData({...formData, country: e.target.value})}
                            placeholder="e.g. United States"
                            className="w-full pl-9 p-2.5 bg-gray-50 dark:bg-midnight-400 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-gold-500 outline-none"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Language</label>
                        <select 
                          value={formData.language}
                          onChange={(e) => setFormData({...formData, language: e.target.value})}
                          className="w-full p-2.5 bg-gray-50 dark:bg-midnight-400 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-gold-500 outline-none"
                        >
                          <option value="English">English</option>
                          <option value="Spanish">Español</option>
                          <option value="French">Français</option>
                          <option value="Hindi">हिन्दी</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-midnight-400/50 rounded-xl border border-gray-100 dark:border-gray-800">
                      <div className="mt-0.5">
                        <input 
                          type="checkbox" 
                          id="notifications"
                          checked={formData.notifications}
                          onChange={(e) => setFormData({...formData, notifications: e.target.checked})}
                          className="w-4 h-4 text-gold-500 rounded border-gray-300 focus:ring-gold-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="notifications" className="font-semibold text-navy-500 dark:text-white block cursor-pointer">
                          Email Notifications
                        </label>
                        <p className="text-sm text-gray-500">Receive reminders about upcoming elections and registration deadlines in your preferred country.</p>
                      </div>
                    </div>

                    <Button type="submit" variant="primary" isLoading={updateProfileMutation.isPending}>
                      Save Preferences
                    </Button>
                  </form>

                </CardContent>
              </Card>
            </div>
          )}

          {/* Bookmarks Tab */}
          {activeTab === 'bookmarks' && (
            <div className="space-y-6 animate-fade-in-up">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-navy-500 dark:text-white">Saved Elections</h2>
                <Badge variant="navy">{savedElections?.length || 0} Saved</Badge>
              </div>

              {loadingElections ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <ElectionCard loading />
                  <ElectionCard loading />
                </div>
              ) : savedElections?.length > 0 ? (
                <div className="grid grid-cols-1 gap-4">
                  {savedElections.map(election => (
                    <div key={election._id} className="relative">
                      {/* For demo purposes, we assume election is a full object. If it's just IDs, we'd need to fetch them. */}
                      <ElectionCard election={election} />
                      <button 
                        onClick={() => removeBookmarkMutation.mutate(election._id)}
                        className="absolute top-4 right-4 z-10 p-2 bg-white/90 dark:bg-midnight-500/90 backdrop-blur-sm rounded-full text-ember-500 hover:bg-ember-50 dark:hover:bg-ember-900/30 transition-colors shadow-sm"
                        title="Remove bookmark"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState 
                  icon={Bookmark} 
                  title="No saved elections" 
                  description="Elections you bookmark while browsing will appear here." 
                />
              )}
            </div>
          )}

          {/* Danger Zone Tab */}
          {activeTab === 'danger' && (
            <div className="space-y-6 animate-fade-in-up">
              <Card className="border-ember-200 dark:border-ember-900/30">
                <CardHeader className="bg-ember-50 dark:bg-ember-900/10 border-b border-ember-100 dark:border-ember-900/20">
                  <CardTitle className="text-ember-600 dark:text-ember-500 flex items-center gap-2">
                    <AlertTriangle size={20} /> Danger Zone
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="font-bold text-gray-800 dark:text-gray-200">Delete Account</h4>
                      <p className="text-sm text-gray-500 mt-1 max-w-md">
                        Permanently delete your account and all associated data, including chat history and voting checklists. This action cannot be undone.
                      </p>
                    </div>
                    <Button variant="danger" onClick={() => setIsDeleteModalOpen(true)}>
                      Delete Account
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal 
        isOpen={isDeleteModalOpen} 
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Account"
      >
        <div className="space-y-4">
          <div className="p-4 bg-ember-50 dark:bg-ember-900/20 text-ember-600 dark:text-ember-400 rounded-lg text-sm">
            <AlertTriangle className="inline mr-2 mb-1" size={16} />
            <strong>Warning:</strong> This will permanently delete your account, saved elections, and chat history.
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Please type <strong>DELETE</strong> to confirm.
          </p>
          <input 
            type="text" 
            placeholder="DELETE"
            className="w-full p-2 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-midnight-500 outline-none focus:ring-2 focus:ring-ember-500"
            id="deleteConfirm"
          />
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="ghost" onClick={() => setIsDeleteModalOpen(false)}>Cancel</Button>
            <Button 
              variant="danger" 
              onClick={() => {
                const val = document.getElementById('deleteConfirm').value;
                if (val === 'DELETE') handleDeleteAccount();
                else toast.error('Please type DELETE to confirm');
              }}
              isLoading={deleteAccountMutation.isPending}
            >
              Confirm Deletion
            </Button>
          </div>
        </div>
      </Modal>

    </div>
  );
}