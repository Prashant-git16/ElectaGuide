import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { 
  Search, Filter, MoreHorizontal, UserCheck, UserX, 
  Trash2, Shield, Eye, Download, ChevronDown, ChevronUp
} from 'lucide-react';

import { adminService } from '@services/api';
import { Card, CardContent } from '@components/ui/Card';
import { Button } from '@components/ui/Button';
import { Badge } from '@components/ui/Badge';
import { Modal } from '@components/ui/Modal';
import { Skeleton } from '@components/ui/Skeleton';
import { EmptyState } from '@components/ui/EmptyState';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [sortData, setSortData] = useState({ field: 'createdAt', order: 'desc' });
  const [selectedUser, setSelectedUser] = useState(null);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch Users
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'users', debouncedSearch, page, sortData],
    queryFn: () => adminService.getUsers({
      search: debouncedSearch,
      page,
      limit: 20,
      sort: sortData.field,
      order: sortData.order
    }),
    select: (res) => res.data.data
  });

  // Mutations
  const updateRoleMutation = useMutation({
    mutationFn: ({ id, role }) => adminService.updateUserRole(id, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      toast.success('User role updated');
    }
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, isActive }) => adminService.updateUserStatus(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      toast.success('User status updated');
    }
  });

  const handleSort = (field) => {
    setSortData(prev => ({
      field,
      order: prev.field === field && prev.order === 'desc' ? 'asc' : 'desc'
    }));
  };

  const exportCSV = () => {
    toast.success('Exporting CSV... (Mocked)');
  };

  return (
    <div className="space-y-6">
      
      {/* ── Header & Actions ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-midnight-500 p-4 rounded-2xl shadow-sm border border-parchment-300 dark:border-midnight-200/20">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search users by name or email..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-midnight-400 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-navy-500 outline-none"
          />
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="bg-white dark:bg-midnight-400">
            <Filter size={16} className="mr-2" /> Filter
          </Button>
          <Button variant="secondary" onClick={exportCSV}>
            <Download size={16} className="mr-2" /> Export CSV
          </Button>
        </div>
      </div>

      {/* ── Data Table ── */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50 dark:bg-midnight-400/50 border-b border-parchment-300 dark:border-midnight-200/20">
              <tr>
                <th className="px-6 py-4 font-semibold cursor-pointer" onClick={() => handleSort('name')}>
                  User {sortData.field === 'name' && (sortData.order === 'desc' ? <ChevronDown size={14} className="inline" /> : <ChevronUp size={14} className="inline" />)}
                </th>
                <th className="px-6 py-4 font-semibold">Role</th>
                <th className="px-6 py-4 font-semibold">Country</th>
                <th className="px-6 py-4 font-semibold cursor-pointer" onClick={() => handleSort('createdAt')}>
                  Joined {sortData.field === 'createdAt' && (sortData.order === 'desc' ? <ChevronDown size={14} className="inline" /> : <ChevronUp size={14} className="inline" />)}
                </th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-6 py-4"><Skeleton className="h-10 w-48" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-6 w-16" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-6 w-16" /></td>
                    <td className="px-6 py-4 text-right"><Skeleton className="h-8 w-8 ml-auto" /></td>
                  </tr>
                ))
              ) : data?.users?.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8">
                    <EmptyState title="No users found" description="Try adjusting your search or filters." />
                  </td>
                </tr>
              ) : (
                data?.users?.map((user) => (
                  <tr key={user._id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50/50 dark:hover:bg-midnight-400/20 transition-colors">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        {user.avatar ? (
                          <img src={user.avatar} alt="" className="w-8 h-8 rounded-full" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-navy-100 dark:bg-navy-900/40 text-navy-600 dark:text-navy-400 flex items-center justify-center font-bold text-xs">
                            {user.name.charAt(0)}
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-navy-500 dark:text-white">{user.name}</p>
                          <p className="text-xs text-gray-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <Badge variant={user.role === 'admin' ? 'navy' : 'default'}>{user.role}</Badge>
                    </td>
                    <td className="px-6 py-3">{user.preferences?.country || 'Not set'}</td>
                    <td className="px-6 py-3 text-xs">
                      {new Date(user.createdAt).toLocaleDateString()}<br/>
                      <span className="text-gray-400">{new Date(user.createdAt).toLocaleTimeString()}</span>
                    </td>
                    <td className="px-6 py-3">
                      <Badge variant={user.isActive ? 'sage' : 'ember'}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-6 py-3 text-right">
                      <button 
                        onClick={() => setSelectedUser(user)}
                        className="btn-icon p-2 text-gray-400 hover:text-navy-500 dark:hover:text-gold-400 transition-colors"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data?.pagination && data.pagination.pages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 dark:border-gray-800">
            <span className="text-sm text-gray-500">
              Showing page {page} of {data.pagination.pages}
            </span>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
              >
                Previous
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                disabled={page === data.pagination.pages}
                onClick={() => setPage(p => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* ── User Detail Modal ── */}
      <Modal 
        isOpen={!!selectedUser} 
        onClose={() => setSelectedUser(null)} 
        title="User Details"
      >
        {selectedUser && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-navy-100 dark:bg-navy-900 flex items-center justify-center text-xl font-bold text-navy-600 dark:text-navy-400">
                {selectedUser.name.charAt(0)}
              </div>
              <div>
                <h3 className="text-lg font-bold text-navy-500 dark:text-white leading-tight">{selectedUser.name}</h3>
                <p className="text-sm text-gray-500">{selectedUser.email}</p>
                <div className="flex gap-2 mt-2">
                  <Badge variant={selectedUser.role === 'admin' ? 'navy' : 'default'}>{selectedUser.role}</Badge>
                  <Badge variant={selectedUser.isActive ? 'sage' : 'ember'}>{selectedUser.isActive ? 'Active' : 'Inactive'}</Badge>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-midnight-400/50 rounded-xl border border-gray-100 dark:border-gray-800 text-center">
                <p className="text-2xl font-bold text-navy-500 dark:text-white">{selectedUser.savedElections?.length || 0}</p>
                <p className="text-xs text-gray-500 font-semibold uppercase">Saved Elections</p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-midnight-400/50 rounded-xl border border-gray-100 dark:border-gray-800 text-center">
                <p className="text-2xl font-bold text-gold-600 dark:text-gold-400">{selectedUser.votingChecklist?.filter(c => c.completed).length || 0}</p>
                <p className="text-xs text-gray-500 font-semibold uppercase">Checklist Steps</p>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-gray-100 dark:border-gray-800">
              <h4 className="text-sm font-bold text-navy-500 dark:text-gray-300">Administrative Actions</h4>
              
              <div className="flex items-center justify-between p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                <div>
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">Account Status</p>
                  <p className="text-xs text-gray-500">Deactivate to block login access</p>
                </div>
                <Button 
                  variant={selectedUser.isActive ? "danger" : "primary"} 
                  size="sm"
                  onClick={() => toggleStatusMutation.mutate({ id: selectedUser._id, isActive: !selectedUser.isActive })}
                  isLoading={toggleStatusMutation.isPending}
                >
                  {selectedUser.isActive ? <><UserX size={14} className="mr-2"/> Deactivate</> : <><UserCheck size={14} className="mr-2"/> Activate</>}
                </Button>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                <div>
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">System Role</p>
                  <p className="text-xs text-gray-500">Grant or revoke admin privileges</p>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => updateRoleMutation.mutate({ id: selectedUser._id, role: selectedUser.role === 'admin' ? 'user' : 'admin' })}
                  isLoading={updateRoleMutation.isPending}
                >
                  <Shield size={14} className="mr-2"/> 
                  {selectedUser.role === 'admin' ? 'Revoke Admin' : 'Make Admin'}
                </Button>
              </div>

            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}