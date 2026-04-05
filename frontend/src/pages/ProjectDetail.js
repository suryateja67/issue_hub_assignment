import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Alert, AlertDescription } from '../components/ui/alert';
import {
  Plus,
  Search,
  AlertCircle,
  Calendar,
  User,
  UserPlus,
  Users,
  Crown,
  Trash2,
  Edit,
  Check,
  X
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

// const priorityColors = {
//   low: 'bg-gray-100 text-gray-800',
//   medium: 'bg-teal-100 text-teal-800',
//   high: 'bg-orange-100 text-orange-800',
//   critical: 'bg-red-100 text-red-800',
// };

// const statusColors = {
//   open: 'bg-emerald-100 text-emerald-800',
//   in_progress: 'bg-amber-100 text-amber-800',
//   resolved: 'bg-teal-100 text-teal-800',
//   closed: 'bg-gray-100 text-gray-800',
// };

// const ProjectDetail = () => {
//   const { projectId } = useParams();
//   const navigate = useNavigate();
//   const { user } = useAuth();

//   const [project, setProject] = useState(null);
//   const [issues, setIssues] = useState([]);
//   const [members, setMembers] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [createDialogOpen, setCreateDialogOpen] = useState(false);
//   const [addMemberDialogOpen, setAddMemberDialogOpen] = useState(false);
//   const [isMaintainer, setIsMaintainer] = useState(false);

//   const [searchQuery, setSearchQuery] = useState('');
//   const [statusFilter, setStatusFilter] = useState('all');
//   const [priorityFilter, setPriorityFilter] = useState('all');
//   const [assigneeFilter, setAssigneeFilter] = useState('all');
//   const [sortBy, setSortBy] = useState('created_at');

//   const [formData, setFormData] = useState({
//     title: '',
//     description: '',
//     priority: 'medium',
//     assignee_id: '',
//   });

//   const [memberFormData, setMemberFormData] = useState({
//     email: '',
//     role: 'member',
//   });
//   const [memberMode, setMemberMode] = useState('existing');
//   const [newMemberFormData, setNewMemberFormData] = useState({
//     name: '',
//     email: '',
//     password: '',
//     role: 'member',
//   });
//   const [availableUsers, setAvailableUsers] = useState([]);
//   const [selectedUser, setSelectedUser] = useState(null);

//   const [error, setError] = useState('');
//   const [memberError, setMemberError] = useState('');
//   const [creating, setCreating] = useState(false);
//   const [addingMember, setAddingMember] = useState(false);

//   useEffect(() => {
//     fetchProjectData();
//   }, [projectId]);

//   useEffect(() => {
//     fetchIssues();
//   }, [searchQuery, statusFilter, priorityFilter, assigneeFilter, sortBy]);

//   const fetchProjectData = async () => {
//     try {
//       const [projectRes, membersRes] = await Promise.all([
//         api.get(`/projects`),
//         api.get(`/projects/${projectId}/members`).catch(() => ({ data: [] })),
//       ]);

//       const currentProject = projectRes.data.find(
//         (p) => p.id === projectId
//       );

//       setProject(currentProject);
//       setMembers(membersRes.data || []);

//       if (user && membersRes.data) {
//         const userMembership = membersRes.data.find(
//           (m) => m.user_id === user.id
//         );
//         setIsMaintainer(userMembership?.role === 'maintainer');
//       }
//     } catch (err) {
//       console.error(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchAvailableUsers = async () => {
//     try {
//       const res = await api.get(`/projects/${projectId}/available-users`);
//       setAvailableUsers(res.data);
//     } catch (err) {
//       console.error('Error fetching available users:', err);
//     }
//   };

//   const fetchIssues = async () => {
//     try {
//       const params = new URLSearchParams();
//       if (searchQuery) params.append('q', searchQuery);
//       if (statusFilter !== 'all') params.append('status', statusFilter);
//       if (priorityFilter !== 'all') params.append('priority', priorityFilter);
//       if (assigneeFilter !== 'all') params.append('assignee', assigneeFilter);
//       if (sortBy) params.append('sort', sortBy);

//       const res = await api.get(
//         `/projects/${projectId}/issues?${params.toString()}`
//       );
//       setIssues(res.data);
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   const handleCreate = async (e) => {
//     e.preventDefault();
//     setCreating(true);
//     setError('');

//     try {
//       await api.post(`/projects/${projectId}/issues`, formData);
//       setCreateDialogOpen(false);
//       setFormData({
//         title: '',
//         description: '',
//         priority: 'medium',
//         assignee_id: '',
//       });
//       fetchIssues();
//     } catch {
//       setError('Failed to create issue');
//     } finally {
//       setCreating(false);
//     }
//   };

//   const handleDeleteProject = async () => {
//     if (!window.confirm('Are you sure you want to delete this project? This action cannot be undone and will delete all issues and data associated with the project.')) return;
    
//     try {
//       await api.delete(`/projects/${projectId}`);
//       navigate('/projects');
//     } catch (err) {
//       console.error('Error deleting project:', err);
//       alert('Failed to delete project');
//     }
//   };

//   const handleAddMember = async (e) => {
//     e.preventDefault();
//     setAddingMember(true);
//     setMemberError('');

//     try {
//       if (memberMode === 'existing') {
//         await api.post(`/projects/${projectId}/members`, {
//           email: selectedUser.email,
//           role: memberFormData.role,
//         });
//       } else {
//         await api.post(
//           `/projects/${projectId}/members/create`,
//           newMemberFormData
//         );
//       }
//       setAddMemberDialogOpen(false);
//       setMemberFormData({ email: '', role: 'member' });
//       setNewMemberFormData({
//         name: '',
//         email: '',
//         password: '',
//         role: 'member',
//       });
//       setSelectedUser(null);
//       fetchProjectData();
//     } catch (err) {
//       setMemberError(err.response?.data?.detail || 'Failed to add member');
//     } finally {
//       setAddingMember(false);
//     }
//   };

//   const handleRemoveMember = async (userId) => {
//     if (!window.confirm('Are you sure you want to remove this member? All their assigned issues will become unassigned.')) return;
    
//     try {
//       await api.delete(`/projects/${projectId}/members/${userId}`);
//       fetchProjectData();
//     } catch (err) {
//       console.error('Error removing member:', err);
//       alert('Failed to remove member');
//     }
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gray-50">
//         <Navbar />
//         <div className="flex justify-center items-center h-96">
//           Loading...
//         </div>
//       </div>
//     );
//   }

//   if (!project) {
//     return (
//       <div className="min-h-screen bg-gray-50">
//         <Navbar />
//         <div className="p-6">
//           <Alert variant="destructive">
//             <AlertDescription>Project not found</AlertDescription>
//           </Alert>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50">
//       <Navbar />

//       <div className="max-w-7xl mx-auto p-6">
//         {/* HEADER SECTION */}
//         <div className="bg-white rounded-lg border p-6 shadow-sm mb-6">
//           <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
//             <div>
//               <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
//               <p className="text-gray-600 mt-1">{project.description}</p>
//               <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
//                 <span className="flex items-center gap-1">
//                   <Users className="h-4 w-4" />
//                   {members.length} member{members.length === 1 ? '' : 's'}
//                 </span>
//                 <span className="flex items-center gap-1">
//                   <AlertCircle className="h-4 w-4" />
//                   {issues.length} issue{issues.length === 1 ? '' : 's'}
//                 </span>
//               </div>
//             </div>

//             <div className="flex flex-col sm:flex-row gap-3">
//               <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
//                 <DialogTrigger asChild>
//                   <Button size="lg" className="bg-teal-600 hover:bg-teal-700">
//                     <Plus className="h-4 w-4 mr-2" />
//                     New Issue
//                   </Button>
//                 </DialogTrigger>

//                 <DialogContent>
//                   <DialogHeader>
//                     <DialogTitle>Create Issue</DialogTitle>
//                     <DialogDescription>
//                       Report a bug or request a feature for {project.name}
//                     </DialogDescription>
//                   </DialogHeader>

//                   <form onSubmit={handleCreate} className="space-y-4 mt-4">
//                     {error && (
//                       <Alert variant="destructive">
//                         <AlertDescription>{error}</AlertDescription>
//                       </Alert>
//                     )}

//                     <Input
//                       required
//                       placeholder="Title"
//                       value={formData.title}
//                       onChange={(e) =>
//                         setFormData({ ...formData, title: e.target.value })
//                       }
//                     />

//                     <Textarea
//                       placeholder="Description"
//                       value={formData.description}
//                       onChange={(e) =>
//                         setFormData({ ...formData, description: e.target.value })
//                       }
//                     />

//                     <div className="grid gap-4 sm:grid-cols-2">
//                       <div className="space-y-1">
//                         <Label htmlFor="priority">Priority</Label>
//                         <Select
//                           value={formData.priority}
//                           onValueChange={(value) =>
//                             setFormData({ ...formData, priority: value })
//                           }
//                         >
//                           <SelectTrigger id="priority" className="w-full">
//                             <SelectValue placeholder="Select priority" />
//                           </SelectTrigger>
//                           <SelectContent>
//                             <SelectItem value="low">Low</SelectItem>
//                             <SelectItem value="medium">Medium</SelectItem>
//                             <SelectItem value="high">High</SelectItem>
//                             <SelectItem value="critical">Critical</SelectItem>
//                           </SelectContent>
//                         </Select>
//                       </div>

//                       <div className="space-y-1">
//                         <Label htmlFor="assignee">Assignee</Label>
//                         <Select
//                           value={formData.assignee_id || 'unassigned'}
//                           onValueChange={(value) =>
//                             setFormData({
//                               ...formData,
//                               assignee_id: value === 'unassigned' ? '' : value,
//                             })
//                           }
//                         >
//                           <SelectTrigger id="assignee" className="w-full">
//                             <SelectValue placeholder="Select assignee" />
//                           </SelectTrigger>
//                           <SelectContent>
//                             <SelectItem value="unassigned">Unassigned</SelectItem>
//                             {members.map((member) => (
//                               <SelectItem
//                                 key={member.user_id}
//                                 value={member.user_id?.toString() || ''}
//                               >
//                                 {member.user?.name || member.user?.email || 'Member'}
//                               </SelectItem>
//                             ))}
//                           </SelectContent>
//                         </Select>
//                       </div>
//                     </div>

//                     <Button type="submit" disabled={creating}>
//                       {creating ? 'Creating...' : 'Create Issue'}
//                     </Button>
//                   </form>
//                 </DialogContent>
//               </Dialog>

//               {isMaintainer && (
//                 <Button
//                   variant="destructive"
//                   size="lg"
//                   onC lick={handleDeleteProject}
//                 >
//                   <Trash2 className="h-4 w-4 mr-2" />
//                   Delete Project
//                 </Button>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* FILTERS AND SEARCH SECTION */}
//         <div className="bg-white rounded-lg border p-4 shadow-sm mb-6">
//           <div className="flex flex-col lg:flex-row gap-4">
//             {/* Search */}
//             <div className="flex-1">
//               <div className="relative">
//                 <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
//                 <Input
//                   placeholder="Search issues..."
//                   value={searchQuery}
//                   onChange={(e) => setSearchQuery(e.target.value)}
//                   className="pl-10"
//                 />
//               </div>
//             </div>

//             {/* Filters */}
//             <div className="flex flex-col sm:flex-row gap-2">
//               <Select value={statusFilter} onValueChange={setStatusFilter}>
//                 <SelectTrigger className="w-32">
//                   <SelectValue placeholder="Status" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">All Status</SelectItem>
//                   <SelectItem value="open">Open</SelectItem>
//                   <SelectItem value="in_progress">In Progress</SelectItem>
//                   <SelectItem value="resolved">Resolved</SelectItem>
//                   <SelectItem value="closed">Closed</SelectItem>
//                 </SelectContent>
//               </Select>

//               <Select value={priorityFilter} onValueChange={setPriorityFilter}>
//                 <SelectTrigger className="w-32">
//                   <SelectValue placeholder="Priority" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">All Priority</SelectItem>
//                   <SelectItem value="low">Low</SelectItem>
//                   <SelectItem value="medium">Medium</SelectItem>
//                   <SelectItem value="high">High</SelectItem>
//                   <SelectItem value="critical">Critical</SelectItem>
//                 </SelectContent>
//               </Select>

//               <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
//                 <SelectTrigger className="w-36">
//                   <SelectValue placeholder="Assignee" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">All Assignees</SelectItem>
//                   <SelectItem value="unassigned">Unassigned</SelectItem>
//                   {members.map((member) => (
//                     <SelectItem
//                       key={member.user_id}
//                       value={member.user_id?.toString() || ''}
//                     >
//                       {member.user?.name || member.user?.email || 'Member'}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>

//               <Select value={sortBy} onValueChange={setSortBy}>
//                 <SelectTrigger className="w-36">
//                   <SelectValue placeholder="Sort by" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="created_at">Newest First</SelectItem>
//                   <SelectItem value="-created_at">Oldest First</SelectItem>
//                   <SelectItem value="priority">Priority</SelectItem>
//                   <SelectItem value="status">Status</SelectItem>
//                   <SelectItem value="title">Title A-Z</SelectItem>
//                 </SelectContent>
//               </Select>

//               {(searchQuery || statusFilter !== 'all' || priorityFilter !== 'all' || assigneeFilter !== 'all') && (
//                 <Button
//                   variant="outline"
//                   size="sm"
//                   onClick={() => {
//                     setSearchQuery('');
//                     setStatusFilter('all');
//                     setPriorityFilter('all');
//                     setAssigneeFilter('all');
//                     setSortBy('created_at');
//                   }}
//                   className="whitespace-nowrap"
//                 >
//                   Clear Filters
//                 </Button>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* MEMBERS SECTION */}
//         <div className="bg-white rounded-lg border p-6 shadow-sm mb-6">
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
//             <div>
//               <h2 className="text-xl font-semibold text-gray-900">Project Members</h2>
//               <p className="text-sm text-gray-500">
//                 {members.length} member{members.length === 1 ? '' : 's'} in this project
//               </p>
//             </div>
//             {isMaintainer && (
//               <Dialog open={addMemberDialogOpen} onOpenChange={(open) => {
//                 setAddMemberDialogOpen(open);
//                 if (open) {
//                   fetchAvailableUsers();
//                 } else {
//                   // Reset form when closing
//                   setMemberFormData({ email: '', role: 'member' });
//                   setNewMemberFormData({
//                     name: '',
//                     email: '',
//                     password: '',
//                     role: 'member',
//                   });
//                   setSelectedUser(null);
//                   setMemberMode('existing');
//                 }
//               }}>
//                 <DialogTrigger asChild>
//                   <Button>
//                     <UserPlus className="h-4 w-4 mr-2" />
//                     Manage Members
//                   </Button>
//                 </DialogTrigger>

//                 <DialogContent className="max-h-[80vh] overflow-y-auto">
//                   <DialogHeader>
//                     <DialogTitle>Manage Project Members</DialogTitle>
//                     <DialogDescription>
//                       View current project members, add existing users, or create new members directly on this project.
//                     </DialogDescription>
//                   </DialogHeader>

//                   <div className="space-y-4 mt-4">
//                     <div className="flex flex-wrap gap-2">
//                       <button
//                         type="button"
//                         className={`rounded-lg border px-4 py-2 text-sm font-medium ${
//                           memberMode === 'existing'
//                             ? 'bg-teal-600 text-white border-teal-600'
//                             : 'bg-white text-gray-700 border-gray-200'
//                         }`}
//                         onClick={() => {
//                           setMemberMode('existing');
//                           setMemberFormData({ email: '', role: 'member' });
//                           setSelectedUser(null);
//                         }}
//                       >
//                         Add existing user
//                       </button>
//                       <button
//                         type="button"
//                         className={`rounded-lg border px-4 py-2 text-sm font-medium ${
//                           memberMode === 'new'
//                             ? 'bg-teal-600 text-white border-teal-600'
//                             : 'bg-white text-gray-700 border-gray-200'
//                         }`}
//                         onClick={() => {
//                           setMemberMode('new');
//                           setNewMemberFormData({
//                             name: '',
//                             email: '',
//                             password: '',
//                             role: 'member',
//                           });
//                         }}
//                       >
//                         Create new member
//                       </button>
//                     </div>

//                     <div className="rounded-lg border bg-gray-50 p-4">
//                       <h3 className="font-semibold">Current members</h3>
//                       <div className="mt-3 grid gap-2 sm:grid-cols-2">
//                         {members.map((member) => (
//                           <div
//                             key={member.id}
//                             className="rounded-lg border bg-white p-3"
//                           >
//                             <div className="font-medium">
//                               {member.user?.name || member.user?.email}
//                             </div>
//                             <div className="text-xs text-gray-500">
//                               {member.user?.email}
//                             </div>
//                             <div className="mt-2 inline-flex items-center rounded-full bg-gray-100 px-2 py-1 text-[11px] uppercase tracking-wide text-gray-700">
//                               {member.role}
//                             </div>
//                           </div>
//                         ))}
//                       </div>
//                     </div>

//                     <form onSubmit={handleAddMember} className="space-y-4">
//                       {memberError && (
//                         <Alert variant="destructive">
//                           <AlertDescription>{memberError}</AlertDescription>
//                         </Alert>
//                       )}

//                       {memberMode === 'existing' ? (
//                         <>
//                           <div>
//                             <Label>Available users</Label>
//                             <div className="mt-2 max-h-48 overflow-y-auto border rounded-lg p-2 bg-gray-50">
//                               {availableUsers.length === 0 ? (
//                                 <p className="text-sm text-gray-500">No available users to add</p>
//                               ) : (
//                                 <div className="space-y-2">
//                                   {availableUsers.map((availableUser) => (
//                                     <div
//                                       key={availableUser.id}
//                                       className={`p-3 bg-white rounded border cursor-pointer hover:bg-gray-50 transition-colors ${
//                                         selectedUser?.id === availableUser.id ? 'ring-2 ring-teal-500 bg-teal-50 border-teal-300' : ''
//                                       }`}
//                                       onClick={() => setSelectedUser(selectedUser?.id === availableUser.id ? null : availableUser)}
//                                     >
//                                       <div className="font-medium">
//                                         {availableUser.name}
//                                       </div>
//                                       <div className="text-sm text-gray-500">
//                                         {availableUser.email}
//                                       </div>
//                                       {selectedUser?.id === availableUser.id && (
//                                         <div className="mt-2 text-xs text-teal-600 font-medium">
//                                           ✓ Selected
//                                         </div>
//                                       )}
//                                     </div>
//                                   ))}
//                                 </div>
//                               )}
//                             </div>
//                           </div>
//                         </>
//                       ) : (
//                         <>
//                           <div>
//                             <Label htmlFor="new-name">Full Name</Label>
//                             <Input
//                               id="new-name"
//                               type="text"
//                               required
//                               value={newMemberFormData.name}
//                               onChange={(e) =>
//                                 setNewMemberFormData({
//                                   ...newMemberFormData,
//                                   name: e.target.value,
//                                 })
//                               }
//                               className="mt-1"
//                               placeholder="John Doe"
//                             />
//                           </div>
//                           <div>
//                             <Label htmlFor="new-email">Email address</Label>
//                             <Input
//                               id="new-email"
//                               type="email"
//                               required
//                               value={newMemberFormData.email}
//                               onChange={(e) =>
//                                 setNewMemberFormData({
//                                   ...newMemberFormData,
//                                   email: e.target.value,
//                                 })
//                               }
//                               className="mt-1"
//                               placeholder="user@example.com"
//                             />
//                           </div>
//                           <div>
//                             <Label htmlFor="new-password">Password</Label>
//                             <Input
//                               id="new-password"
//                               type="password"
//                               required
//                               value={newMemberFormData.password}
//                               onChange={(e) =>
//                                 setNewMemberFormData({
//                                   ...newMemberFormData,
//                                   password: e.target.value,
//                                 })
//                               }
//                               className="mt-1"
//                               placeholder="••••••••"
//                             />
//                             <p className="text-xs text-gray-500 mt-1">
//                               Password must be at least 6 characters.
//                             </p>
//                           </div>
//                         </>
//                       )}

//                       <div>
//                         <Label htmlFor="member-role">Role</Label>
//                         <Select
//                           value={
//                             memberMode === 'existing'
//                               ? memberFormData.role
//                               : newMemberFormData.role
//                           }
//                           onValueChange={(value) => {
//                             const role = value;
//                             if (memberMode === 'existing') {
//                               setMemberFormData({
//                                 ...memberFormData,
//                                 role,
//                               });
//                             } else {
//                               setNewMemberFormData({
//                                 ...newMemberFormData,
//                                 role,
//                               });
//                             }
//                           }}
//                         >
//                           <SelectTrigger id="member-role" className="w-full">
//                             <SelectValue placeholder="Select role" />
//                           </SelectTrigger>
//                           <SelectContent>
//                             <SelectItem value="member">Member</SelectItem>
//                             <SelectItem value="maintainer">Maintainer</SelectItem>
//                           </SelectContent>
//                         </Select>
//                       </div>

//                       <Button
//                         type="submit"
//                         disabled={addingMember || (memberMode === 'existing' && !selectedUser)}
//                       >
//                         {addingMember ? 'Saving...' : 'Save member'}
//                       </Button>
//                     </form>
//                   </div>
//                 </DialogContent>
//               </Dialog>
//             )}
//           </div>

//           <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
//             {members.map((member) => (
//               <div
//                 key={member.id}
//                 className="rounded-lg border p-4 bg-gray-50 hover:bg-gray-100 transition-colors relative group"
//               >
//                 <div className="flex items-center gap-3">
//                   <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center">
//                     <User className="h-4 w-4 text-teal-600" />
//                   </div>
//                   <div className="flex-1 min-w-0">
//                     <div className="font-medium text-gray-900 truncate">
//                       {member.user?.name || member.user?.email}
//                     </div>
//                     <div className="text-xs text-gray-500 truncate">
//                       {member.user?.email}
//                     </div>
//                   </div>
//                 </div>
//                 <div className="mt-3 flex items-center justify-between">
//                   <div className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
//                     member.role === 'maintainer'
//                       ? 'bg-purple-100 text-purple-800'
//                       : 'bg-blue-100 text-blue-800'
//                   }`}>
//                     {member.role === 'maintainer' && <Crown className="h-3 w-3 mr-1" />}
//                     {member.role}
//                   </div>
//                   {isMaintainer && member.user_id !== user.id && (
//                     <Button
//                       variant="ghost"
//                       size="sm"
//                       onClick={() => handleRemoveMember(member.user_id)}
//                       className="h-6 w-6 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
//                     >
//                       <Trash2 className="h-3 w-3" />
//                     </Button>
//                   )}
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* ISSUES SECTION */}
//         <div className="bg-white rounded-lg border shadow-sm">
//           <div className="p-6 border-b">
//             <h2 className="text-xl font-semibold text-gray-900">Issues</h2>
//             <p className="text-sm text-gray-500 mt-1">
//               {issues.length} issue{issues.length === 1 ? '' : 's'} found
//             </p>
//           </div>

//           {issues.length === 0 ? (
//             <div className="text-center py-12">
//               <AlertCircle className="mx-auto h-12 w-12 text-gray-400" />
//               <h3 className="mt-4 text-lg font-medium text-gray-900">No issues found</h3>
//               <p className="mt-2 text-gray-500">
//                 {searchQuery || statusFilter !== 'all' || priorityFilter !== 'all' || assigneeFilter !== 'all'
//                   ? 'Try adjusting your filters or search terms.'
//                   : 'Get started by creating your first issue.'}
//               </p>
//             </div>
//           ) : (
//             <div className="divide-y divide-gray-200">
//               {issues.map((issue) => (
//                 <div
//                   key={issue.id}
//                   onClick={() => navigate(`/issues/${issue.id}`)}
//                   className="p-6 hover:bg-gray-50 cursor-pointer transition-colors"
//                 >
//                   <div className="flex items-start justify-between gap-4">
//                     <div className="flex-1 min-w-0">
//                       <h3 className="text-lg font-medium text-gray-900 mb-2">
//                         {issue.title}
//                       </h3>
//                       {issue.description && (
//                         <p className="text-gray-600 text-sm mb-3 line-clamp-2">
//                           {issue.description}
//                         </p>
//                       )}
//                       <div className="flex items-center gap-4 text-sm text-gray-500">
//                         <span className="flex items-center gap-1">
//                           <Calendar className="h-4 w-4" />
//                           {new Date(issue.created_at).toLocaleDateString()}
//                         </span>
//                         {issue.assignee && (
//                           <span className="flex items-center gap-1">
//                             <User className="h-4 w-4" />
//                             {issue.assignee.name || issue.assignee.email}
//                           </span>
//                         )}
//                       </div>
//                     </div>
//                     <div className="flex items-center gap-2 flex-shrink-0">
//                       <Badge className={statusColors[issue.status]}>
//                         {issue.status.replace('_', ' ')}
//                       </Badge>
//                       <Badge className={priorityColors[issue.priority]}>
//                         {issue.priority}
//                       </Badge>
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );

//               {/* Filters */}
//               <div className="flex flex-col sm:flex-row gap-2">
//                 <Select value={statusFilter} onValueChange={setStatusFilter}>
//                   <SelectTrigger className="w-32">
//                     <SelectValue placeholder="Status" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="all">All Status</SelectItem>
//                     <SelectItem value="open">Open</SelectItem>
//                     <SelectItem value="in_progress">In Progress</SelectItem>
//                     <SelectItem value="resolved">Resolved</SelectItem>
//                     <SelectItem value="closed">Closed</SelectItem>
//                   </SelectContent>
//                 </Select>

//                 <Select value={priorityFilter} onValueChange={setPriorityFilter}>
//                   <SelectTrigger className="w-32">
//                     <SelectValue placeholder="Priority" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="all">All Priority</SelectItem>
//                     <SelectItem value="low">Low</SelectItem>
//                     <SelectItem value="medium">Medium</SelectItem>
//                     <SelectItem value="high">High</SelectItem>
//                     <SelectItem value="critical">Critical</SelectItem>
//                   </SelectContent>
//                 </Select>

//                 <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
//                   <SelectTrigger className="w-36">
//                     <SelectValue placeholder="Assignee" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="all">All Assignees</SelectItem>
//                     <SelectItem value="unassigned">Unassigned</SelectItem>
//                     {members.map((member) => (
//                       <SelectItem
//                         key={member.user_id}
//                         value={member.user_id?.toString() || ''}
//                       >
//                         {member.user?.name || member.user?.email || 'Member'}
//                       </SelectItem>
//                     ))}
//                   </SelectContent>
//                 </Select>

//                 <Select value={sortBy} onValueChange={setSortBy}>
//                   <SelectTrigger className="w-36">
//                     <SelectValue placeholder="Sort by" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="created_at">Newest First</SelectItem>
//                     <SelectItem value="-created_at">Oldest First</SelectItem>
//                     <SelectItem value="priority">Priority</SelectItem>
//                     <SelectItem value="status">Status</SelectItem>
//                     <SelectItem value="title">Title A-Z</SelectItem>
//                   </SelectContent>
//                 </Select>

//                 {(searchQuery || statusFilter !== 'all' || priorityFilter !== 'all' || assigneeFilter !== 'all') && (
//                   <Button
//                     variant="outline"
//                     size="sm"
//                     onClick={() => {
//                       setSearchQuery('');
//                       setStatusFilter('all');
//                       setPriorityFilter('all');
//                       setAssigneeFilter('all');
//                       setSortBy('created_at');
//                     }}
//                     className="whitespace-nowrap"
//                   >
//                     Clear Filters
//                   </Button>
//                 )}
//               </div>
//             </div>
//           </div>

//           <div className="bg-white rounded-lg border p-4 shadow-sm mb-6 w-full">
//             <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//               <div>
//                 <h2 className="text-lg font-semibold">Project Members</h2>
//                 <p className="text-sm text-gray-500">
//                   {members.length} member{members.length === 1 ? '' : 's'} in this project
//                 </p>
//               </div>
//               {isMaintainer && (
//                 <Dialog open={addMemberDialogOpen} onOpenChange={(open) => {
//                   setAddMemberDialogOpen(open);
//                   if (open) {
//                     fetchAvailableUsers();
//                   } else {
//                     // Reset form when closing
//                     setMemberFormData({ email: '', role: 'member' });
//                     setNewMemberFormData({
//                       name: '',
//                       email: '',
//                       password: '',
//                       role: 'member',
//                     });
//                     setSelectedUser(null);
//                     setMemberMode('existing');
//                   }
//                 }}>
//                   <DialogTrigger asChild>
//                     <Button>
//                       <UserPlus className="h-4 w-4 mr-2" />
//                       Manage Members
//                     </Button>
//                   </DialogTrigger>

//                   <DialogContent className="max-h-[80vh] overflow-y-auto">
//                     <DialogHeader>
//                       <DialogTitle>Manage Project Members</DialogTitle>
//                       <DialogDescription>
//                         View current project members, add existing users, or create new members directly on this project.
//                       </DialogDescription>
//                     </DialogHeader>

//                     <div className="space-y-4 mt-4">
//                       <div className="flex flex-wrap gap-2">
//                         <button
//                           type="button"
//                           className={`rounded-lg border px-4 py-2 text-sm font-medium ${
//                             memberMode === 'existing'
//                               ? 'bg-teal-600 text-white border-teal-600'
//                               : 'bg-white text-gray-700 border-gray-200'
//                           }`}
//                           onClick={() => {
//                             setMemberMode('existing');
//                             setMemberFormData({ email: '', role: 'member' });
//                             setSelectedUser(null);
//                           }}
//                         >
//                           Add existing user
//                         </button>
//                         <button
//                           type="button"
//                           className={`rounded-lg border px-4 py-2 text-sm font-medium ${
//                             memberMode === 'new'
//                               ? 'bg-teal-600 text-white border-teal-600'
//                               : 'bg-white text-gray-700 border-gray-200'
//                           }`}
//                           onClick={() => {
//                             setMemberMode('new');
//                             setNewMemberFormData({
//                               name: '',
//                               email: '',
//                               password: '',
//                               role: 'member',
//                             });
//                           }}
//                         >
//                           Create new member
//                         </button>
//                       </div>

//                       <div className="rounded-lg border bg-gray-50 p-4">
//                         <h3 className="font-semibold">Current members</h3>
//                         <div className="mt-3 grid gap-2 sm:grid-cols-2">
//                           {members.map((member) => (
//                             <div
//                               key={member.id}
//                               className="rounded-lg border bg-white p-3"
//                             >
//                               <div className="font-medium">
//                                 {member.user?.name || member.user?.email}
//                               </div>
//                               <div className="text-xs text-gray-500">
//                                 {member.user?.email}
//                               </div>
//                               <div className="mt-2 inline-flex items-center rounded-full bg-gray-100 px-2 py-1 text-[11px] uppercase tracking-wide text-gray-700">
//                                 {member.role}
//                               </div>
//                             </div>
//                           ))}
//                         </div>
//                       </div>

//                       <form onSubmit={handleAddMember} className="space-y-4">
//                         {memberError && (
//                           <Alert variant="destructive">
//                             <AlertDescription>{memberError}</AlertDescription>
//                           </Alert>
//                         )}

//                         {memberMode === 'existing' ? (
//                           <>
//                             <div>
//                               <Label>Available users</Label>
//                               <div className="mt-2 max-h-48 overflow-y-auto border rounded-lg p-2 bg-gray-50">
//                                 {availableUsers.length === 0 ? (
//                                   <p className="text-sm text-gray-500">No available users to add</p>
//                                 ) : (
//                                   <div className="space-y-2">
//                                     {availableUsers.map((availableUser) => (
//                                       <div
//                                         key={availableUser.id}
//                                         className={`p-3 bg-white rounded border cursor-pointer hover:bg-gray-50 transition-colors ${
//                                           selectedUser?.id === availableUser.id ? 'ring-2 ring-teal-500 bg-teal-50 border-teal-300' : ''
//                                         }`}
//                                         onClick={() => setSelectedUser(selectedUser?.id === availableUser.id ? null : availableUser)}
//                                       >
//                                         <div className="font-medium">
//                                           {availableUser.name}
//                                         </div>
//                                         <div className="text-sm text-gray-500">
//                                           {availableUser.email}
//                                         </div>
//                                         {selectedUser?.id === availableUser.id && (
//                                           <div className="mt-2 text-xs text-teal-600 font-medium">
//                                             ✓ Selected
//                                           </div>
//                                         )}
//                                       </div>
//                                     ))}
//                                   </div>
//                                 )}
//                               </div>
//                             </div>
//                           </>
//                         ) : (
//                           <>
//                             <div>
//                               <Label htmlFor="new-name">Full Name</Label>
//                               <Input
//                                 id="new-name"
//                                 type="text"
//                                 required
//                                 value={newMemberFormData.name}
//                                 onChange={(e) =>
//                                   setNewMemberFormData({
//                                     ...newMemberFormData,
//                                     name: e.target.value,
//                                   })
//                                 }
//                                 className="mt-1"
//                                 placeholder="John Doe"
//                               />
//                             </div>
//                             <div>
//                               <Label htmlFor="new-email">Email address</Label>
//                               <Input
//                                 id="new-email"
//                                 type="email"
//                                 required
//                                 value={newMemberFormData.email}
//                                 onChange={(e) =>
//                                   setNewMemberFormData({
//                                     ...newMemberFormData,
//                                     email: e.target.value,
//                                   })
//                                 }
//                                 className="mt-1"
//                                 placeholder="user@example.com"
//                               />
//                             </div>
//                             <div>
//                               <Label htmlFor="new-password">Password</Label>
//                               <Input
//                                 id="new-password"
//                                 type="password"
//                                 required
//                                 value={newMemberFormData.password}
//                                 onChange={(e) =>
//                                   setNewMemberFormData({
//                                     ...newMemberFormData,
//                                     password: e.target.value,
//                                   })
//                                 }
//                                 className="mt-1"
//                                 placeholder="••••••••"
//                               />
//                               <p className="text-xs text-gray-500 mt-1">
//                                 Password must be at least 6 characters.
//                               </p>
//                             </div>
//                           </>
//                         )}

//                         <div>
//                           <Label htmlFor="member-role">Role</Label>
//                           <Select
//                             value={
//                               memberMode === 'existing'
//                                 ? memberFormData.role
//                                 : newMemberFormData.role
//                             }
//                             onValueChange={(value) => {
//                               const role = value;
//                               if (memberMode === 'existing') {
//                                 setMemberFormData({
//                                   ...memberFormData,
//                                   role,
//                                 });
//                               } else {
//                                 setNewMemberFormData({
//                                   ...newMemberFormData,
//                                   role,
//                                 });
//                               }
//                             }}
//                           >
//                             <SelectTrigger id="member-role" className="w-full">
//                               <SelectValue placeholder="Select role" />
//                             </SelectTrigger>
//                             <SelectContent>
//                               <SelectItem value="member">Member</SelectItem>
//                               <SelectItem value="maintainer">Maintainer</SelectItem>
//                             </SelectContent>
//                           </Select>
//                         </div>

//                         <Button 
//                           type="submit" 
//                           disabled={addingMember || (memberMode === 'existing' && !selectedUser)}
//                         >
//                           {addingMember ? 'Saving...' : 'Save member'}
//                         </Button>
//                       </form>
//                     </div>
//                   </DialogContent>
//                 </Dialog>
//               )}
//             </div>

//             <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
//               {members.map((member) => (
//                 <div
//                   key={member.id}
//                   className="rounded-lg border px-3 py-2 bg-gray-50 relative"
//                 >
//                   <div className="font-medium">
//                     {member.user?.name || member.user?.email}
//                   </div>
//                   <div className="text-xs text-gray-500">
//                     {member.user?.email}
//                   </div>
//                   <div className="mt-1 inline-flex items-center rounded-full bg-gray-100 px-2 py-1 text-[11px] uppercase tracking-wide text-gray-700">
//                     {member.role}
//                   </div>
//                   {isMaintainer && member.user_id !== user.id && (
//                     <Button
//                       variant="ghost"
//                       size="sm"
//                       onClick={() => handleRemoveMember(member.user_id)}
//                       className="absolute top-1 right-1 h-6 w-6 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
//                     >
//                       <Trash2 className="h-3 w-3" />
//                     </Button>
//                   )}
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* ISSUES */}
//         {issues.length === 0 ? (
//           <div className="text-center py-12 bg-white rounded-lg border">
//             <AlertCircle className="mx-auto h-10 w-10 text-gray-400" />
//             <p>No issues found</p>
//           </div>
//         ) : (
//           issues.map((issue) => (
//             <div
//               key={issue.id}
//               onClick={() => navigate(`/issues/${issue.id}`)}
//               className="bg-white p-4 mb-3 rounded border cursor-pointer"
//             >
//               <h3 className="font-semibold">{issue.title}</h3>
//               <Badge className={priorityColors[issue.priority]}>
//                 {issue.priority}
//               </Badge>
//             </div>
//           ))
//         )}
//       </div>
//     </div>
//   );
// };

// export default ProjectDetail;

const priorityColors = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-teal-100 text-teal-800',
  high: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800',
};

const statusColors = {
  open: 'bg-emerald-100 text-emerald-800',
  in_progress: 'bg-amber-100 text-amber-800',
  resolved: 'bg-teal-100 text-teal-800',
  closed: 'bg-gray-100 text-gray-800',
};

const ProjectDetail = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [project, setProject] = useState(null);
  const [issues, setIssues] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [addMemberDialogOpen, setAddMemberDialogOpen] = useState(false);
  const [isMaintainer, setIsMaintainer] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('created_at');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    assignee_id: '',
  });

  const [memberFormData, setMemberFormData] = useState({
    email: '',
    role: 'member',
  });
  const [memberMode, setMemberMode] = useState('existing');
  const [newMemberFormData, setNewMemberFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'member',
  });
  const [availableUsers, setAvailableUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [error, setError] = useState('');
  const [memberError, setMemberError] = useState('');
  const [creating, setCreating] = useState(false);
  const [addingMember, setAddingMember] = useState(false);

  const [editingProjectName, setEditingProjectName] = useState(false);
  const [editingProjectDescription, setEditingProjectDescription] = useState(false);
  const [projectNameInput, setProjectNameInput] = useState('');
  const [projectDescriptionInput, setProjectDescriptionInput] = useState('');

  const fetchProjectData = useCallback(async () => {
    try {
      const [projectRes, membersRes] = await Promise.all([
        api.get(`/projects`),
        api.get(`/projects/${projectId}/members`).catch(() => ({ data: [] })),
      ]);

      const currentProject = projectRes.data.find(
        (p) => p.id === projectId
      );

      setProject(currentProject);
      setMembers(membersRes.data || []);

      if (user && membersRes.data) {
        const userMembership = membersRes.data.find(
          (m) => m.user_id === user.id
        );
        setIsMaintainer(userMembership?.role === 'maintainer');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [projectId, user]);

  const fetchIssues = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('q', searchQuery);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (priorityFilter !== 'all') params.append('priority', priorityFilter);
      if (assigneeFilter !== 'all') params.append('assignee', assigneeFilter);
      if (sortBy) params.append('sort', sortBy);

      const res = await api.get(
        `/projects/${projectId}/issues?${params.toString()}`
      );
      setIssues(res.data);
    } catch (err) {
      console.error(err);
    }
  }, [projectId, searchQuery, statusFilter, priorityFilter, assigneeFilter, sortBy]);

  const fetchAvailableUsers = async () => {
    try {
      const res = await api.get(`/projects/${projectId}/available-users`);
      setAvailableUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    setError('');

    try {
      await api.post(`/projects/${projectId}/issues`, formData);
      setCreateDialogOpen(false);
      setFormData({
        title: '',
        description: '',
        priority: 'medium',
        assignee_id: '',
      });
      fetchIssues();
    } catch {
      setError('Failed to create issue');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!window.confirm('Are you sure you want to delete this project? This action cannot be undone and will delete all issues and data associated with the project.')) return;
    
    try {
      await api.delete(`/projects/${projectId}`);
      navigate('/projects');
    } catch (err) {
      console.error('Error deleting project:', err);
      alert('Failed to delete project');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setAddingMember(true);
    setMemberError('');

    try {
      if (memberMode === 'existing') {
        await api.post(`/projects/${projectId}/members`, {
          email: selectedUser.email,
          role: memberFormData.role,
        });
      } else {
        await api.post(`/projects/${projectId}/members/create`, newMemberFormData);
      }
      setAddMemberDialogOpen(false);
      setMemberFormData({ email: '', role: 'member' });
      setNewMemberFormData({
        name: '',
        email: '',
        password: '',
        role: 'member',
      });
      setSelectedUser(null);
      fetchProjectData();
    } catch (err) {
      setMemberError(err.response?.data?.detail || 'Failed to add member');
    } finally {
      setAddingMember(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm('Are you sure you want to remove this member? All their assigned issues will become unassigned.')) return;
    
    try {
      await api.delete(`/projects/${projectId}/members/${userId}`);
      fetchProjectData();
    } catch (err) {
      console.error('Error removing member:', err);
      alert('Failed to remove member');
    }
  };

  const handleSaveProjectName = async () => {
    try {
      await api.patch(`/projects/${projectId}`, { name: projectNameInput });
      setEditingProjectName(false);
      fetchProjectData();
    } catch (err) {
      console.error('Error updating project name:', err);
      alert('Failed to update project name');
    }
  };

  const handleSaveProjectDescription = async () => {
    try {
      await api.patch(`/projects/${projectId}`, { description: projectDescriptionInput });
      setEditingProjectDescription(false);
      fetchProjectData();
    } catch (err) {
      console.error('Error updating project description:', err);
      alert('Failed to update project description');
    }
  };

  useEffect(() => {
    fetchProjectData();
  }, [fetchProjectData]);

  useEffect(() => {
    fetchIssues();
  }, [fetchIssues]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex justify-center items-center h-96">
          Loading...
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="p-6">
          <Alert variant="destructive">
            <AlertDescription>Project not found</AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto p-6">
        {/* HEADER SECTION */}
        <div className="bg-white rounded-lg border p-6 shadow-sm mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="group">
              {editingProjectName ? (
                <div className="flex items-center gap-2">
                  <Input
                    value={projectNameInput}
                    onChange={(e) => setProjectNameInput(e.target.value)}
                    className="text-3xl font-bold text-gray-900 border-none p-0 h-auto focus:ring-0"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveProjectName();
                      if (e.key === 'Escape') {
                        setEditingProjectName(false);
                        setProjectNameInput(project.name);
                      }
                    }}
                  />
                  <Button size="sm" onClick={handleSaveProjectName} className="h-8 w-8 p-0">
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingProjectName(false);
                      setProjectNameInput(project.name);
                    }}
                    className="h-8 w-8 p-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
                  {isMaintainer && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setEditingProjectName(true);
                        setProjectNameInput(project.name);
                      }}
                      className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              )}

              {editingProjectDescription ? (
                <div className="flex items-start gap-2 mt-1">
                  <Textarea
                    value={projectDescriptionInput}
                    onChange={(e) => setProjectDescriptionInput(e.target.value)}
                    className="text-gray-600 border-none p-0 h-auto focus:ring-0 resize-none"
                    rows={2}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSaveProjectDescription();
                      }
                      if (e.key === 'Escape') {
                        setEditingProjectDescription(false);
                        setProjectDescriptionInput(project.description || '');
                      }
                    }}
                  />
                  <Button size="sm" onClick={handleSaveProjectDescription} className="h-8 w-8 p-0 mt-1">
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingProjectDescription(false);
                      setProjectDescriptionInput(project.description || '');
                    }}
                    className="h-8 w-8 p-0 mt-1"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-start gap-2 mt-1">
                  <p className="text-gray-600">{project.description}</p>
                  {isMaintainer && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setEditingProjectDescription(true);
                        setProjectDescriptionInput(project.description || '');
                      }}
                      className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              )}

              <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {members.length} member{members.length === 1 ? '' : 's'}
                </span>
                <span className="flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {issues.length} issue{issues.length === 1 ? '' : 's'}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {isMaintainer && (
                <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="lg" className="bg-teal-600 hover:bg-teal-700">
                      <Plus className="h-4 w-4 mr-2" />
                      New Issue
                    </Button>
                  </DialogTrigger>

                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create Issue</DialogTitle>
                    <DialogDescription>
                      Report a bug or request a feature for {project.name}
                    </DialogDescription>
                  </DialogHeader>

                  <form onSubmit={handleCreate} className="space-y-4 mt-4">
                    {error && (
                      <Alert variant="destructive">
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}

                    <Input
                      required
                      placeholder="Title"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                    />

                    <Textarea
                      placeholder="Description (optional)"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1">
                        <Label htmlFor="priority">Priority</Label>
                        <Select
                          value={formData.priority}
                          onValueChange={(value) =>
                            setFormData({ ...formData, priority: value })
                          }
                        >
                          <SelectTrigger id="priority" className="w-full">
                            <SelectValue placeholder="Select priority" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                            <SelectItem value="critical">Critical</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor="assignee">Assignee (optional)</Label>
                        <Select
                          value={formData.assignee_id || 'unassigned'}
                          onValueChange={(value) =>
                            setFormData({
                              ...formData,
                              assignee_id: value === 'unassigned' ? '' : value,
                            })
                          }
                        >
                          <SelectTrigger id="assignee" className="w-full">
                            <SelectValue placeholder="Select assignee" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="unassigned">Unassigned</SelectItem>
                            {members.map((member) => (
                              <SelectItem
                                key={member.user_id}
                                value={member.user_id?.toString() || ''}
                              >
                                {member.user?.name || member.user?.email || 'Member'}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <Button type="submit" disabled={creating} className="w-full">
                      {creating ? 'Creating...' : 'Create Issue'}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
              )}

              {isMaintainer && (
                <Button
                  variant="destructive"
                  size="lg"
                  onClick={handleDeleteProject}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Project
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* FILTERS AND SEARCH SECTION */}
        <div className="bg-white rounded-lg border p-4 shadow-sm mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search issues..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>

              <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="Assignee" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Assignees</SelectItem>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                  {members.map((member) => (
                    <SelectItem
                      key={member.user_id}
                      value={member.user_id?.toString() || ''}
                    >
                      {member.user?.name || member.user?.email || 'Member'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="created_at">Newest First</SelectItem>
                  <SelectItem value="-created_at">Oldest First</SelectItem>
                  <SelectItem value="priority">Priority</SelectItem>
                  <SelectItem value="status">Status</SelectItem>
                  <SelectItem value="title">Title A-Z</SelectItem>
                </SelectContent>
              </Select>

              {(searchQuery || statusFilter !== 'all' || priorityFilter !== 'all' || assigneeFilter !== 'all') && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                    setPriorityFilter('all');
                    setAssigneeFilter('all');
                    setSortBy('created_at');
                  }}
                  className="whitespace-nowrap"
                >
                  Clear Filters
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* MEMBERS SECTION */}
        <div className="bg-white rounded-lg border p-6 shadow-sm mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Project Members</h2>
              <p className="text-sm text-gray-500">
                {members.length} member{members.length === 1 ? '' : 's'} in this project
              </p>
            </div>
            {isMaintainer && (
              <Dialog open={addMemberDialogOpen} onOpenChange={(open) => {
                setAddMemberDialogOpen(open);
                if (open) {
                  fetchAvailableUsers();
                } else {
                  // Reset form when closing
                  setMemberFormData({ email: '', role: 'member' });
                  setNewMemberFormData({
                    name: '',
                    email: '',
                    password: '',
                    role: 'member',
                  });
                  setSelectedUser(null);
                  setMemberMode('existing');
                }
              }}>
                <DialogTrigger asChild>
                  <Button>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Manage Members
                  </Button>
                </DialogTrigger>

                <DialogContent className="max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Manage Project Members</DialogTitle>
                    <DialogDescription>
                      View current project members, add existing users, or create new members directly on this project.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-4 mt-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className={`rounded-lg border px-4 py-2 text-sm font-medium ${
                          memberMode === 'existing'
                            ? 'bg-teal-600 text-white border-teal-600'
                            : 'bg-white text-gray-700 border-gray-200'
                        }`}
                        onClick={() => {
                          setMemberMode('existing');
                          setMemberFormData({ email: '', role: 'member' });
                          setSelectedUser(null);
                        }}
                      >
                        Add existing user
                      </button>
                      <button
                        type="button"
                        className={`rounded-lg border px-4 py-2 text-sm font-medium ${
                          memberMode === 'new'
                            ? 'bg-teal-600 text-white border-teal-600'
                            : 'bg-white text-gray-700 border-gray-200'
                        }`}
                        onClick={() => {
                          setMemberMode('new');
                          setNewMemberFormData({
                            name: '',
                            email: '',
                            password: '',
                            role: 'member',
                          });
                        }}
                      >
                        Create new member
                      </button>
                    </div>

                    <div className="rounded-lg border bg-gray-50 p-4">
                      <h3 className="font-semibold">Current members</h3>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {members.map((member) => (
                          <div
                            key={member.id}
                            className="rounded-lg border bg-white p-3"
                          >
                            <div className="font-medium">
                              {member.user?.name || member.user?.email}
                            </div>
                            <div className="text-xs text-gray-500">
                              {member.user?.email}
                            </div>
                            <div className="mt-2 inline-flex items-center rounded-full bg-gray-100 px-2 py-1 text-[11px] uppercase tracking-wide text-gray-700">
                              {member.role}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <form onSubmit={handleAddMember} className="space-y-4">
                      {memberError && (
                        <Alert variant="destructive">
                          <AlertDescription>{memberError}</AlertDescription>
                        </Alert>
                      )}

                      {memberMode === 'existing' ? (
                        <>
                          <div>
                            <Label>Available users</Label>
                            <div className="mt-2 max-h-48 overflow-y-auto border rounded-lg p-2 bg-gray-50">
                              {availableUsers.length === 0 ? (
                                <p className="text-sm text-gray-500">No available users to add</p>
                              ) : (
                                <div className="space-y-2">
                                  {availableUsers.map((availableUser) => (
                                    <div
                                      key={availableUser.id}
                                      className={`p-3 bg-white rounded border cursor-pointer hover:bg-gray-50 transition-colors ${
                                        selectedUser?.id === availableUser.id ? 'ring-2 ring-teal-500 bg-teal-50 border-teal-300' : ''
                                      }`}
                                      onClick={() => setSelectedUser(selectedUser?.id === availableUser.id ? null : availableUser)}
                                    >
                                      <div className="font-medium">
                                        {availableUser.name}
                                      </div>
                                      <div className="text-sm text-gray-500">
                                        {availableUser.email}
                                      </div>
                                      {selectedUser?.id === availableUser.id && (
                                        <div className="mt-2 text-xs text-teal-600 font-medium">
                                          ✓ Selected
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <div>
                            <Label htmlFor="new-name">Full Name</Label>
                            <Input
                              id="new-name"
                              type="text"
                              required
                              value={newMemberFormData.name}
                              onChange={(e) =>
                                setNewMemberFormData({
                                  ...newMemberFormData,
                                  name: e.target.value,
                                })
                              }
                              className="mt-1"
                              placeholder="John Doe"
                            />
                          </div>
                          <div>
                            <Label htmlFor="new-email">Email address</Label>
                            <Input
                              id="new-email"
                              type="email"
                              required
                              value={newMemberFormData.email}
                              onChange={(e) =>
                                setNewMemberFormData({
                                  ...newMemberFormData,
                                  email: e.target.value,
                                })
                              }
                              className="mt-1"
                              placeholder="user@example.com"
                            />
                          </div>
                          <div>
                            <Label htmlFor="new-password">Password</Label>
                            <Input
                              id="new-password"
                              type="password"
                              required
                              value={newMemberFormData.password}
                              onChange={(e) =>
                                setNewMemberFormData({
                                  ...newMemberFormData,
                                  password: e.target.value,
                                })
                              }
                              className="mt-1"
                              placeholder="••••••••"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              Password must be at least 6 characters.
                            </p>
                          </div>
                        </>
                      )}

                      <div>
                        <Label htmlFor="member-role">Role</Label>
                        <Select
                          value={
                            memberMode === 'existing'
                              ? memberFormData.role
                              : newMemberFormData.role
                          }
                          onValueChange={(value) => {
                            const role = value;
                            if (memberMode === 'existing') {
                              setMemberFormData({
                                ...memberFormData,
                                role,
                              });
                            } else {
                              setNewMemberFormData({
                                ...newMemberFormData,
                                role,
                              });
                            }
                          }}
                        >
                          <SelectTrigger id="member-role" className="w-full">
                            <SelectValue placeholder="Select role" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="member">Member</SelectItem>
                            <SelectItem value="maintainer">Maintainer</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <Button
                        type="submit"
                        disabled={addingMember || (memberMode === 'existing' && !selectedUser)}
                      >
                        {addingMember ? 'Saving...' : 'Save member'}
                      </Button>
                    </form>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {members.map((member) => (
              <div
                key={member.id}
                className="rounded-lg border p-4 bg-gray-50 hover:bg-gray-100 transition-colors relative group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center">
                    <User className="h-4 w-4 text-teal-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900 truncate">
                      {member.user?.name || member.user?.email}
                    </div>
                    <div className="text-xs text-gray-500 truncate">
                      {member.user?.email}
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                    member.role === 'maintainer'
                      ? 'bg-purple-100 text-purple-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {member.role === 'maintainer' && <Crown className="h-3 w-3 mr-1" />}
                    {member.role}
                  </div>
                  {isMaintainer && member.user_id !== user.id && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveMember(member.user_id)}
                      className="h-6 w-6 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ISSUES SECTION */}
        <div className="bg-white rounded-lg border shadow-sm">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold text-gray-900">Issues</h2>
            <p className="text-sm text-gray-500 mt-1">
              {issues.length} issue{issues.length === 1 ? '' : 's'} found
            </p>
          </div>

          {issues.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-4 text-lg font-medium text-gray-900">No issues found</h3>
              <p className="mt-2 text-gray-500">
                {searchQuery || statusFilter !== 'all' || priorityFilter !== 'all' || assigneeFilter !== 'all'
                  ? 'Try adjusting your filters or search terms.'
                  : 'Get started by creating your first issue.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {issues.map((issue) => (
                <div
                  key={issue.id}
                  onClick={() => navigate(`/issues/${issue.id}`)}
                  className="p-6 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        {issue.title}
                      </h3>
                      {issue.description && (
                        <p className="text-gray-600 text-sm mb-3">
                          {issue.description.length > 100 
                            ? `${issue.description.substring(0, 100)}...` 
                            : issue.description}
                        </p>
                      )}
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {new Date(issue.created_at).toLocaleDateString()}
                        </span>
                        {issue.assignee && (
                          <span className="flex items-center gap-1">
                            <User className="h-4 w-4" />
                            {issue.assignee.name || issue.assignee.email}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge className={statusColors[issue.status]}>
                        {issue.status.replace('_', ' ')}
                      </Badge>
                      <Badge className={priorityColors[issue.priority]}>
                        {issue.priority}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectDetail;