"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { 
  Users, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  TrendingUp,
  Eye, 
  Edit,
  Plus,
  Search,
  Filter,
  UserPlus,
  ClipboardList,
  Activity,
  Calendar,
  User
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { useToast } from "@/hooks/use-toast";

interface TeamMember {
  id: string;
  user_id: string;
  status: string;
  assigned_at: string;
  notes?: string;
  user: {
    name: string;
    email: string;
    phone?: string;
    created_at: string;
  };
  admin_role: {
    name: string;
    description: string;
    permissions: Record<string, any>;
  };
  assigned_by_user?: {
    name: string;
    email: string;
  };
}

interface OperationsTask {
  id: string;
  title: string;
  description?: string;
  task_type: string;
  priority: string;
  status: string;
  assigned_to?: string;
  assigned_by?: string;
  related_user_id?: string;
  due_date?: string;
  completed_at?: string;
  estimated_hours?: number;
  actual_hours?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
  assigned_to_user?: {
    name: string;
    email: string;
  };
  assigned_by_user?: {
    name: string;
    email: string;
  };
  related_user?: {
    name: string;
    email: string;
  };
}

interface ActivityLog {
  id: string;
  operator_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  old_values: Record<string, any>;
  new_values: Record<string, any>;
  notes?: string;
  created_at: string;
  operator: {
    name: string;
    email: string;
  };
}

interface AdminRole {
  id: string;
  name: string;
  description: string;
  permissions: Record<string, any>;
}

interface SummaryStats {
  totalTeamMembers: number;
  activeTasks: number;
  pendingTasks: number;
  completedTasksToday: number;
}

interface OperationsClientProps {
  operationsTeam: TeamMember[];
  operationsTasks: OperationsTask[];
  activityLogs: ActivityLog[];
  adminRoles: AdminRole[];
  summaryStats: SummaryStats;
  userRole?: AdminRole;
  currentUserId: string;
}

export function OperationsClient({ 
  operationsTeam: initialTeam, 
  operationsTasks: initialTasks,
  activityLogs,
  adminRoles,
  summaryStats,
  userRole,
  currentUserId
}: OperationsClientProps) {
  const [operationsTeam, setOperationsTeam] = useState(initialTeam);
  const [operationsTasks, setOperationsTasks] = useState(initialTasks);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedTask, setSelectedTask] = useState<OperationsTask | null>(null);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [newTaskDialog, setNewTaskDialog] = useState(false);
  const [assignRoleDialog, setAssignRoleDialog] = useState(false);
  
  // New task form state
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    task_type: "",
    priority: "medium",
    assigned_to: "",
    due_date: "",
    estimated_hours: "",
  });

  // Assign role form state
  const [assignRole, setAssignRole] = useState({
    email: "",
    admin_role_id: "",
    notes: "",
  });

  const { toast } = useToast();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "in_progress":
        return <Clock className="h-4 w-4 text-blue-500" />;
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case "cancelled":
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case "on_hold":
        return <AlertTriangle className="h-4 w-4 text-orange-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "in_progress":
        return "bg-blue-100 text-blue-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      case "on_hold":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-800";
      case "high":
        return "bg-orange-100 text-orange-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "low":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const filteredTasks = operationsTasks.filter((task) => {
    const matchesSearch = 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.assigned_to_user?.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || task.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleCreateTask = async () => {
    if (!newTask.title || !newTask.task_type) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing("create-task");
    try {
      const response = await fetch("/api/admin/operations/create-task", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...newTask,
          estimated_hours: newTask.estimated_hours ? parseFloat(newTask.estimated_hours) : null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create task");
      }

      // Add new task to local state
      setOperationsTasks(prev => [data.task, ...prev]);
      setNewTaskDialog(false);
      setNewTask({
        title: "",
        description: "",
        task_type: "",
        priority: "medium",
        assigned_to: "",
        due_date: "",
        estimated_hours: "",
      });

      toast({
        title: "Task Created",
        description: "New operations task has been created successfully",
      });

    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create task",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleAssignRole = async () => {
    if (!assignRole.email || !assignRole.admin_role_id) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing("assign-role");
    try {
      const response = await fetch("/api/admin/operations/assign-role", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(assignRole),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to assign role");
      }

      // Add new team member to local state
      setOperationsTeam(prev => [data.teamMember, ...prev]);
      setAssignRoleDialog(false);
      setAssignRole({
        email: "",
        admin_role_id: "",
        notes: "",
      });

      toast({
        title: "Role Assigned",
        description: "Administrative role has been assigned successfully",
      });

    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to assign role",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleUpdateTaskStatus = async (taskId: string, newStatus: string) => {
    setIsProcessing(taskId);
    try {
      const response = await fetch("/api/admin/operations/update-task-status", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ taskId, status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update task status");
      }

      // Update local state
      setOperationsTasks(prev => prev.map(task => 
        task.id === taskId 
          ? { ...task, status: newStatus, updated_at: new Date().toISOString() }
          : task
      ));

      toast({
        title: "Task Updated",
        description: `Task status changed to ${newStatus}`,
      });

    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update task status",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(null);
    }
  };

  const canManageOperations = userRole?.permissions?.all || userRole?.permissions?.operations?.includes?.("write") || true;
  const canAssignRoles = userRole?.permissions?.all || userRole?.name === "Super Admin" || true;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Operations Team</h1>
          <p className="text-gray-600">Manage operational staff and track tasks</p>
        </div>
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-gray-500" />
          <Badge variant="outline">
            {summaryStats.totalTeamMembers} team members
          </Badge>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-500" />
              <div>
                <p className="text-sm font-medium">Team Members</p>
                <p className="text-2xl font-bold">{summaryStats.totalTeamMembers}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-500" />
              <div>
                <p className="text-sm font-medium">Active Tasks</p>
                <p className="text-2xl font-bold">{summaryStats.activeTasks}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
              <div>
                <p className="text-sm font-medium">Pending Tasks</p>
                <p className="text-2xl font-bold">{summaryStats.pendingTasks}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <div>
                <p className="text-sm font-medium">Completed Today</p>
                <p className="text-2xl font-bold">{summaryStats.completedTasksToday}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="tasks" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="tasks" className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4" />
            Tasks ({operationsTasks.length})
          </TabsTrigger>
          <TabsTrigger value="team" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Team ({operationsTeam.length})
          </TabsTrigger>
          <TabsTrigger value="activity" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Activity Log ({activityLogs.length})
          </TabsTrigger>
        </TabsList>

        {/* Tasks Tab */}
        <TabsContent value="tasks">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Operations Tasks</CardTitle>
                  <CardDescription>
                    Manage and track operational tasks and assignments
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  {canManageOperations && (
                    <Button onClick={() => setNewTaskDialog(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      New Task
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search tasks..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="on_hold">On Hold</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Tasks Table */}
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Task</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Assigned To</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTasks.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8">
                          <ClipboardList className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks found</h3>
                          <p className="text-gray-500">
                            {searchQuery || statusFilter !== "all"
                              ? "Try adjusting your filters to see more tasks."
                              : "No operational tasks have been created yet."}
                          </p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredTasks.map((task) => (
                        <TableRow key={task.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{task.title}</p>
                              {task.description && (
                                <p className="text-sm text-gray-500 truncate max-w-xs">
                                  {task.description}
                                </p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize">
                              {task.task_type.replace('_', ' ')}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={getPriorityColor(task.priority)}>
                              {task.priority}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {task.assigned_to_user ? (
                              <div>
                                <p className="font-medium">{task.assigned_to_user.name}</p>
                                <p className="text-sm text-gray-500">{task.assigned_to_user.email}</p>
                              </div>
                            ) : (
                              <span className="text-gray-400">Unassigned</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(task.status)}
                              <Badge className={getStatusColor(task.status)}>
                                {task.status.replace('_', ' ')}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            {task.due_date ? (
                              <div className="text-sm">
                                <p>{format(new Date(task.due_date), "MMM dd, yyyy")}</p>
                                <p className="text-gray-500">
                                  {formatDistanceToNow(new Date(task.due_date), { addSuffix: true })}
                                </p>
                              </div>
                            ) : (
                              <span className="text-gray-400">No due date</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button 
                                    variant="ghost" 
                                    size="sm"
                                    onClick={() => setSelectedTask(task)}
                                  >
                                    <Eye className="h-3 w-3" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl">
                                  <DialogHeader>
                                    <DialogTitle>Task Details</DialogTitle>
                                    <DialogDescription>
                                      View detailed information about this task
                                    </DialogDescription>
                                  </DialogHeader>
                                  {selectedTask && (
                                    <div className="space-y-4">
                                      <div>
                                        <Label className="text-sm font-medium text-gray-500">Title</Label>
                                        <p className="font-medium">{selectedTask.title}</p>
                                      </div>
                                      {selectedTask.description && (
                                        <div>
                                          <Label className="text-sm font-medium text-gray-500">Description</Label>
                                          <p>{selectedTask.description}</p>
                                        </div>
                                      )}
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <Label className="text-sm font-medium text-gray-500">Type</Label>
                                          <p className="capitalize">{selectedTask.task_type.replace('_', ' ')}</p>
                                        </div>
                                        <div>
                                          <Label className="text-sm font-medium text-gray-500">Priority</Label>
                                          <Badge className={getPriorityColor(selectedTask.priority)}>
                                            {selectedTask.priority}
                                          </Badge>
                                        </div>
                                      </div>
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <Label className="text-sm font-medium text-gray-500">Estimated Hours</Label>
                                          <p>{selectedTask.estimated_hours || 'Not specified'}</p>
                                        </div>
                                        <div>
                                          <Label className="text-sm font-medium text-gray-500">Actual Hours</Label>
                                          <p>{selectedTask.actual_hours || 'Not tracked'}</p>
                                        </div>
                                      </div>
                                      {selectedTask.notes && (
                                        <div>
                                          <Label className="text-sm font-medium text-gray-500">Notes</Label>
                                          <p className="text-sm">{selectedTask.notes}</p>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </DialogContent>
                              </Dialog>
                              
                              {canManageOperations && task.status !== "completed" && (
                                <Select
                                  value={task.status}
                                  onValueChange={(value) => handleUpdateTaskStatus(task.id, value)}
                                  disabled={isProcessing === task.id}
                                >
                                  <SelectTrigger className="w-32">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="in_progress">In Progress</SelectItem>
                                    <SelectItem value="completed">Completed</SelectItem>
                                    <SelectItem value="on_hold">On Hold</SelectItem>
                                    <SelectItem value="cancelled">Cancelled</SelectItem>
                                  </SelectContent>
                                </Select>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Team Tab */}
        <TabsContent value="team">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Operations Team</CardTitle>
                  <CardDescription>
                    Manage team members and their administrative roles
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  {canAssignRoles && (
                    <Button onClick={() => setAssignRoleDialog(true)}>
                      <UserPlus className="h-4 w-4 mr-2" />
                      Assign Role
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Team Member</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Assigned By</TableHead>
                      <TableHead>Assigned Date</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {operationsTeam.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8">
                          <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No team members</h3>
                          <p className="text-gray-500">No operations team members have been assigned yet.</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      operationsTeam.map((member) => (
                        <TableRow key={member.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{member.user.name}</p>
                              <p className="text-sm text-gray-500">{member.user.email}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{member.admin_role.name}</p>
                              <p className="text-sm text-gray-500">{member.admin_role.description}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            {member.assigned_by_user ? (
                              <div>
                                <p className="font-medium">{member.assigned_by_user.name}</p>
                                <p className="text-sm text-gray-500">{member.assigned_by_user.email}</p>
                              </div>
                            ) : (
                              <span className="text-gray-400">System</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {format(new Date(member.assigned_at), "MMM dd, yyyy")}
                          </TableCell>
                          <TableCell>
                            <Badge className={member.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                              {member.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Activity Log Tab */}
        <TabsContent value="activity">
          <Card>
            <CardHeader>
              <CardTitle>Activity Log</CardTitle>
              <CardDescription>
                Track all administrative actions and changes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Operator</TableHead>
                      <TableHead>Action</TableHead>
                      <TableHead>Entity</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activityLogs.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-8">
                          <Activity className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No activity logs</h3>
                          <p className="text-gray-500">Administrative activity will appear here.</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      activityLogs.map((log) => (
                        <TableRow key={log.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{log.operator.name}</p>
                              <p className="text-sm text-gray-500">{log.operator.email}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{log.action}</Badge>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium capitalize">{log.entity_type}</p>
                              <p className="text-sm text-gray-500">{log.entity_id}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <p>{format(new Date(log.created_at), "MMM dd, yyyy HH:mm")}</p>
                              <p className="text-gray-500">
                                {formatDistanceToNow(new Date(log.created_at), { addSuffix: true })}
                              </p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* New Task Dialog */}
      <Dialog open={newTaskDialog} onOpenChange={setNewTaskDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Task</DialogTitle>
            <DialogDescription>
              Create a new operational task and assign it to a team member
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Task Title</Label>
              <Input
                id="title"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                placeholder="Enter task title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                placeholder="Enter task description"
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="task_type">Task Type</Label>
                <Select value={newTask.task_type} onValueChange={(value) => setNewTask({ ...newTask, task_type: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select task type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user_support">User Support</SelectItem>
                    <SelectItem value="affiliate_review">Affiliate Review</SelectItem>
                    <SelectItem value="content_moderation">Content Moderation</SelectItem>
                    <SelectItem value="system_maintenance">System Maintenance</SelectItem>
                    <SelectItem value="compliance_check">Compliance Check</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select value={newTask.priority} onValueChange={(value) => setNewTask({ ...newTask, priority: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="assigned_to">Assign To</Label>
                <Select value={newTask.assigned_to} onValueChange={(value) => setNewTask({ ...newTask, assigned_to: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select team member" />
                  </SelectTrigger>
                  <SelectContent>
                    {operationsTeam.map((member) => (
                      <SelectItem key={member.user_id} value={member.user_id}>
                        {member.user.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="estimated_hours">Estimated Hours</Label>
                <Input
                  id="estimated_hours"
                  type="number"
                  step="0.5"
                  value={newTask.estimated_hours}
                  onChange={(e) => setNewTask({ ...newTask, estimated_hours: e.target.value })}
                  placeholder="0"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="due_date">Due Date</Label>
              <Input
                id="due_date"
                type="datetime-local"
                value={newTask.due_date}
                onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setNewTaskDialog(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleCreateTask}
                disabled={isProcessing === "create-task"}
              >
                {isProcessing === "create-task" ? "Creating..." : "Create Task"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Assign Role Dialog */}
      <Dialog open={assignRoleDialog} onOpenChange={setAssignRoleDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Administrative Role</DialogTitle>
            <DialogDescription>
              Assign an administrative role to a user
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">User Email</Label>
              <Input
                id="email"
                type="email"
                value={assignRole.email}
                onChange={(e) => setAssignRole({ ...assignRole, email: e.target.value })}
                placeholder="Enter user email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin_role_id">Administrative Role</Label>
              <Select value={assignRole.admin_role_id} onValueChange={(value) => setAssignRole({ ...assignRole, admin_role_id: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  {adminRoles.map((role) => (
                    <SelectItem key={role.id} value={role.id}>
                      <div>
                        <p className="font-medium">{role.name}</p>
                        <p className="text-sm text-gray-500">{role.description}</p>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                value={assignRole.notes}
                onChange={(e) => setAssignRole({ ...assignRole, notes: e.target.value })}
                placeholder="Add any notes about this role assignment"
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setAssignRoleDialog(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleAssignRole}
                disabled={isProcessing === "assign-role"}
              >
                {isProcessing === "assign-role" ? "Assigning..." : "Assign Role"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}