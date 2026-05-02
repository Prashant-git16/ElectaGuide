import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { 
  Plus, Edit, Trash2, GripVertical, CheckCircle2, AlertCircle
} from 'lucide-react';

import { adminService, electionService } from '@services/api';
import { Card, CardContent } from '@components/ui/Card';
import { Button } from '@components/ui/Button';
import { Badge } from '@components/ui/Badge';
import { Modal } from '@components/ui/Modal';
import { Skeleton } from '@components/ui/Skeleton';
import toast from 'react-hot-toast';

// Validation Schema
const electionSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  country: z.string().min(2, "Country is required"),
  state: z.string().optional(),
  electionType: z.enum(['General', 'Primary', 'Local', 'Referendum']),
  date: z.string().refine(val => !isNaN(Date.parse(val)), "Invalid date"),
  registrationDeadline: z.string().refine(val => !isNaN(Date.parse(val)), "Invalid date"),
  description: z.string().min(10, "Description too short"),
  officialWebsite: z.string().url("Must be a valid URL").optional().or(z.literal('')),
  votingSystem: z.string(),
  phases: z.array(z.object({
    name: z.string().min(1, "Phase name required"),
    startDate: z.string(),
    endDate: z.string(),
    description: z.string()
  }))
});

export default function AdminElections() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingElection, setEditingElection] = useState(null);

  // Form Setup
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(electionSchema),
    defaultValues: {
      electionType: 'General',
      phases: [{ name: '', startDate: '', endDate: '', description: '' }]
    }
  });

  const { fields: phaseFields, append: appendPhase, remove: removePhase } = useFieldArray({
    control,
    name: "phases"
  });

  // Fetch Elections
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'elections'],
    queryFn: () => electionService.getElections({ limit: 50 }),
    select: (res) => res.data.data.elections
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data) => adminService.createElection(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'elections'] });
      toast.success('Election created successfully');
      setIsModalOpen(false);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => adminService.updateElection(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'elections'] });
      toast.success('Election updated successfully');
      setIsModalOpen(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => adminService.deleteElection(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'elections'] });
      toast.success('Election deleted');
    }
  });

  const openCreateModal = () => {
    setEditingElection(null);
    reset({
      title: '', country: '', state: '', electionType: 'General', 
      date: new Date().toISOString().split('T')[0],
      registrationDeadline: new Date().toISOString().split('T')[0],
      description: '', officialWebsite: '', votingSystem: '',
      phases: [{ name: '', startDate: '', endDate: '', description: '' }]
    });
    setIsModalOpen(true);
  };

  const openEditModal = (election) => {
    setEditingElection(election);
    reset({
      ...election,
      date: new Date(election.date).toISOString().split('T')[0],
      registrationDeadline: new Date(election.registrationDeadline).toISOString().split('T')[0],
      phases: election.phases.map(p => ({
        ...p,
        startDate: new Date(p.startDate).toISOString().split('T')[0],
        endDate: new Date(p.endDate).toISOString().split('T')[0]
      }))
    });
    setIsModalOpen(true);
  };

  const onSubmit = (formData) => {
    if (editingElection) {
      updateMutation.mutate({ id: editingElection._id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this election? This cannot be undone.")) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-midnight-500 p-4 rounded-2xl shadow-sm border border-parchment-300 dark:border-midnight-200/20">
        <h2 className="heading-sm text-navy-500 dark:text-white">Manage Elections</h2>
        <Button onClick={openCreateModal} className="shadow-gold">
          <Plus size={16} className="mr-2" /> Create Election
        </Button>
      </div>

      {/* Data Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50 dark:bg-midnight-400/50 border-b border-parchment-300 dark:border-midnight-200/20">
              <tr>
                <th className="px-6 py-4 font-semibold">Election Title</th>
                <th className="px-6 py-4 font-semibold">Location</th>
                <th className="px-6 py-4 font-semibold">Type</th>
                <th className="px-6 py-4 font-semibold">Date</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-6 py-4"><Skeleton className="h-6 w-48" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-6 w-16" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
                    <td className="px-6 py-4 text-right"><Skeleton className="h-8 w-16 ml-auto" /></td>
                  </tr>
                ))
              ) : (
                data?.map((election) => (
                  <tr key={election._id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50/50 dark:hover:bg-midnight-400/20 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-navy-500 dark:text-white leading-tight">{election.title}</p>
                      <p className="text-xs text-gray-500 mt-1 truncate max-w-[250px]">{election.description}</p>
                    </td>
                    <td className="px-6 py-4">
                      {election.country} {election.state ? `• ${election.state}` : ''}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={election.electionType === 'General' ? 'navy' : 'gold'}>{election.electionType}</Badge>
                    </td>
                    <td className="px-6 py-4 font-medium text-xs">
                      {new Date(election.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openEditModal(election)} className="btn-icon p-1.5 text-gray-400 hover:text-navy-500 transition-colors">
                          <Edit size={16} />
                        </button>
                        <button onClick={() => handleDelete(election._id)} className="btn-icon p-1.5 text-gray-400 hover:text-ember-500 transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingElection ? "Edit Election" : "Create New Election"}
        className="max-w-3xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Title</label>
              <input {...register("title")} className="w-full p-2 border rounded-lg dark:bg-midnight-400 dark:border-gray-700" />
              {errors.title && <p className="text-ember-500 text-xs mt-1">{errors.title.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Election Type</label>
              <select {...register("electionType")} className="w-full p-2 border rounded-lg dark:bg-midnight-400 dark:border-gray-700">
                <option value="General">General</option>
                <option value="Primary">Primary</option>
                <option value="Local">Local</option>
                <option value="Referendum">Referendum</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Country</label>
              <input {...register("country")} className="w-full p-2 border rounded-lg dark:bg-midnight-400 dark:border-gray-700" />
              {errors.country && <p className="text-ember-500 text-xs mt-1">{errors.country.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">State / Region (Optional)</label>
              <input {...register("state")} className="w-full p-2 border rounded-lg dark:bg-midnight-400 dark:border-gray-700" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Election Date</label>
              <input type="date" {...register("date")} className="w-full p-2 border rounded-lg dark:bg-midnight-400 dark:border-gray-700" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Reg. Deadline</label>
              <input type="date" {...register("registrationDeadline")} className="w-full p-2 border rounded-lg dark:bg-midnight-400 dark:border-gray-700" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Official Website</label>
              <input type="url" {...register("officialWebsite")} className="w-full p-2 border rounded-lg dark:bg-midnight-400 dark:border-gray-700" placeholder="https://" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Description</label>
              <textarea {...register("description")} rows="3" className="w-full p-2 border rounded-lg dark:bg-midnight-400 dark:border-gray-700" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Voting System Explanation (Markdown)</label>
              <textarea {...register("votingSystem")} rows="4" className="w-full p-2 border rounded-lg dark:bg-midnight-400 dark:border-gray-700 font-mono text-sm" />
            </div>
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-bold text-navy-500 dark:text-white">Election Phases</h4>
              <Button type="button" variant="outline" size="sm" onClick={() => appendPhase({ name: '', startDate: '', endDate: '', description: '' })}>
                <Plus size={14} className="mr-1" /> Add Phase
              </Button>
            </div>
            
            <div className="space-y-4">
              {phaseFields.map((field, index) => (
                <div key={field.id} className="p-4 bg-gray-50 dark:bg-midnight-400/30 rounded-xl border border-gray-200 dark:border-gray-700 flex gap-4">
                  <div className="mt-2 text-gray-400 cursor-grab"><GripVertical size={20} /></div>
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="md:col-span-2">
                      <input {...register(`phases.${index}.name`)} placeholder="Phase Name (e.g. Early Voting)" className="w-full p-2 border rounded-lg text-sm dark:bg-midnight-500 dark:border-gray-600" />
                    </div>
                    <div>
                      <input type="date" {...register(`phases.${index}.startDate`)} className="w-full p-2 border rounded-lg text-sm dark:bg-midnight-500 dark:border-gray-600" />
                    </div>
                    <div>
                      <input type="date" {...register(`phases.${index}.endDate`)} className="w-full p-2 border rounded-lg text-sm dark:bg-midnight-500 dark:border-gray-600" />
                    </div>
                    <div className="md:col-span-2">
                      <input {...register(`phases.${index}.description`)} placeholder="Description" className="w-full p-2 border rounded-lg text-sm dark:bg-midnight-500 dark:border-gray-600" />
                    </div>
                  </div>
                  <button type="button" onClick={() => removePhase(index)} className="btn-icon p-2 text-ember-500 h-fit self-start hover:bg-ember-50 dark:hover:bg-ember-900/20">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={createMutation.isPending || updateMutation.isPending}>
              {editingElection ? 'Update Election' : 'Create Election'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}