import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Alert, AlertDescription } from '../components/ui/alert';
import { 
  ArrowLeft,
  Calendar,
  User,
  MessageSquare,
  Edit,
  Trash2,
  Check,
  X
} from 'lucide-react';
import api from '../services/api';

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

const IssueDetail = () => {
  const { issueId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [issue, setIssue] = useState(null);
  const [comments, setComments] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMaintainer, setIsMaintainer] = useState(false);
  
  const [commentBody, setCommentBody] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  
  const [editingStatus, setEditingStatus] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [editingAssignee, setEditingAssignee] = useState(false);
  const [newAssignee, setNewAssignee] = useState('');

  const [editingTitle, setEditingTitle] = useState(false);
  const [editingDescription, setEditingDescription] = useState(false);
  const [titleInput, setTitleInput] = useState('');
  const [descriptionInput, setDescriptionInput] = useState('');

  useEffect(() => {
    fetchIssueData();
  }, [issueId]);

  const fetchIssueData = async () => {
    try {
      const [issueRes, commentsRes] = await Promise.all([
        api.get(`/issues/${issueId}`),
        api.get(`/issues/${issueId}/comments`),
      ]);
      
      setIssue(issueRes.data);
      setComments(commentsRes.data);
      
      // Fetch project members to check if user is maintainer
      try {
        const membersRes = await api.get(`/projects/${issueRes.data.project_id}/members`);
        setMembers(membersRes.data || []);
        
        const userMembership = membersRes.data?.find(m => m.user_id === user.id);
        setIsMaintainer(userMembership?.role === 'maintainer');
      } catch (err) {
        // If endpoint doesn't exist, assume not maintainer
        setIsMaintainer(false);
      }
      
      setNewStatus(issueRes.data.status);
      setNewAssignee(issueRes.data.assignee_id || '');
    } catch (error) {
      console.error('Error fetching issue:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentBody.trim()) return;
    
    setSubmittingComment(true);
    try {
      await api.post(`/issues/${issueId}/comments`, { body: commentBody });
      setCommentBody('');
      fetchIssueData(); // Refresh to get new comment
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleUpdateStatus = async () => {
    try {
      await api.patch(`/issues/${issueId}`, { status: newStatus });
      setEditingStatus(false);
      fetchIssueData();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleUpdateAssignee = async () => {
    try {
      await api.patch(`/issues/${issueId}`, { assignee_id: newAssignee || null });
      setEditingAssignee(false);
      fetchIssueData();
    } catch (error) {
      console.error('Error updating assignee:', error);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this issue?')) return;
    
    try {
      await api.delete(`/issues/${issueId}`);
      navigate(`/projects/${issue.project_id}`);
    } catch (error) {
      console.error('Error deleting issue:', error);
      alert('Failed to delete issue');
    }
  };

  const handleSaveTitle = async () => {
    try {
      await api.patch(`/issues/${issueId}`, { title: titleInput });
      setEditingTitle(false);
      fetchIssueData();
    } catch (error) {
      console.error('Error updating title:', error);
      alert('Failed to update issue title');
    }
  };

  const handleSaveDescription = async () => {
    try {
      await api.patch(`/issues/${issueId}`, { description: descriptionInput });
      setEditingDescription(false);
      fetchIssueData();
    } catch (error) {
      console.error('Error updating description:', error);
      alert('Failed to update issue description');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
        </div>
      </div>
    );
  }

  if (!issue) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Alert variant="destructive">
            <AlertDescription>Issue not found</AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  const canEdit = isMaintainer;
  const canChangeStatus = isMaintainer;

  return (
    <div className="min-h-screen bg-gray-50" data-testid="issue-detail-page">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate(`/projects/${issue.project_id}`)}
          className="mb-4 flex items-center space-x-2"
          data-testid="back-button"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Project</span>
        </Button>

        {/* Issue Header */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1 group">
              <div className="flex items-center space-x-2 mb-3">
                <Badge className={priorityColors[issue.priority]}>
                  {issue.priority}
                </Badge>
                {editingStatus && canChangeStatus ? (
                  <div className="flex items-center space-x-2">
                    <Select value={newStatus} onValueChange={setNewStatus}>
                      <SelectTrigger className="w-40" data-testid="status-edit-select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button size="sm" onClick={handleUpdateStatus} data-testid="status-save-button">
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingStatus(false);
                        setNewStatus(issue.status);
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Badge
                    className={`${statusColors[issue.status]} cursor-pointer`}
                    onClick={() => canChangeStatus && setEditingStatus(true)}
                    data-testid="status-badge"
                  >
                    {issue.status.replace('_', ' ')}
                    {canChangeStatus && <Edit className="inline h-3 w-3 ml-1" />}
                  </Badge>
                )}
              </div>
              
              {editingTitle ? (
                <div className="flex items-center gap-2 mb-4">
                  <Input
                    value={titleInput}
                    onChange={(e) => setTitleInput(e.target.value)}
                    className="text-2xl font-bold text-gray-900 border-none p-0 h-auto focus:ring-0"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveTitle();
                      if (e.key === 'Escape') {
                        setEditingTitle(false);
                        setTitleInput(issue.title);
                      }
                    }}
                  />
                  <Button size="sm" onClick={handleSaveTitle} className="h-8 w-8 p-0">
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingTitle(false);
                      setTitleInput(issue.title);
                    }}
                    className="h-8 w-8 p-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2 mb-4">
                  <h1 className="text-2xl font-bold text-gray-900">{issue.title}</h1>
                  {canEdit && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setEditingTitle(true);
                        setTitleInput(issue.title);
                      }}
                      className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              )}
              
              {editingDescription ? (
                <div className="flex items-start gap-2">
                  <Textarea
                    value={descriptionInput}
                    onChange={(e) => setDescriptionInput(e.target.value)}
                    className="text-gray-700 border-none p-0 h-auto focus:ring-0 resize-none"
                    rows={3}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSaveDescription();
                      }
                      if (e.key === 'Escape') {
                        setEditingDescription(false);
                        setDescriptionInput(issue.description || '');
                      }
                    }}
                  />
                  <Button size="sm" onClick={handleSaveDescription} className="h-8 w-8 p-0 mt-1">
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingDescription(false);
                      setDescriptionInput(issue.description || '');
                    }}
                    className="h-8 w-8 p-0 mt-1"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-start gap-2">
                  {issue.description && (
                    <p className="text-gray-700 whitespace-pre-wrap">{issue.description}</p>
                  )}
                  {canEdit && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setEditingDescription(true);
                        setDescriptionInput(issue.description || '');
                      }}
                      className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              )}
            </div>
            
            {canEdit && (
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDelete}
                className="ml-4"
                data-testid="delete-issue-button"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
          
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mt-6 pt-6 border-t">
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-2" />
              Created {new Date(issue.created_at).toLocaleDateString()}
            </div>
            
            {issue.reporter && (
              <div className="flex items-center">
                <User className="h-4 w-4 mr-2" />
                Reported by {issue.reporter.name}
              </div>
            )}
            
            <div className="flex items-center">
              {editingAssignee && canChangeStatus ? (
                <div className="flex items-center space-x-2">
                  <span className="text-sm">Assignee:</span>
                  <Select value={newAssignee || "unassigned"} onValueChange={(value) => setNewAssignee(value === "unassigned" ? "" : value)}>
                    <SelectTrigger className="w-40" data-testid="assignee-edit-select">
                      <SelectValue placeholder="Unassigned" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unassigned">Unassigned</SelectItem>
                      {members.map((member) => (
                        <SelectItem key={member.user_id} value={member.user_id}>
                          {member.user?.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button size="sm" onClick={handleUpdateAssignee} data-testid="assignee-save-button">
                    Save
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingAssignee(false);
                      setNewAssignee(issue.assignee_id || '');
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <>
                  <User className="h-4 w-4 mr-2" />
                  <span>
                    Assigned to {issue.assignee ? issue.assignee.name : 'Unassigned'}
                  </span>
                  {canChangeStatus && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditingAssignee(true)}
                      className="ml-2"
                      data-testid="assignee-edit-button"
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <MessageSquare className="h-5 w-5 mr-2" />
            Comments ({comments.length})
          </h2>
          
          {/* Comment Form */}
          <form onSubmit={handleAddComment} className="mb-6">
            <Textarea
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              placeholder="Add a comment..."
              rows={3}
              className="mb-2"
              data-testid="comment-input"
            />
            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={submittingComment || !commentBody.trim()}
                data-testid="comment-submit-button"
              >
                {submittingComment ? 'Adding...' : 'Add Comment'}
              </Button>
            </div>
          </form>
          
          {/* Comments List */}
          <div className="space-y-4">
            {comments.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No comments yet. Be the first to comment!</p>
            ) : (
              comments.map((comment) => (
                <div
                  key={comment.id}
                  className="border border-gray-200 rounded-lg p-4"
                  data-testid={`comment-${comment.id}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="bg-teal-100 rounded-full h-8 w-8 flex items-center justify-center">
                        <User className="h-4 w-4 text-teal-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {comment.author?.name || 'Unknown User'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(comment.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-700 whitespace-pre-wrap ml-10">
                    {comment.body}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssueDetail;
