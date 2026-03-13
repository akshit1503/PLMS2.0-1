import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Mail, Phone, Shield, MoreVertical, Plus, X, Grid3x3, List, Clock } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Team = () => {
  const [securityStaff, setSecurityStaff] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [newMember, setNewMember] = useState({
    name: '',
    employee_id: '',
    phone: '',
    email: '',
    shift: 'morning',
    department_assigned: ''
  });

  useEffect(() => {
    fetchSecurityStaff();
  }, []);

  const fetchSecurityStaff = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/security-staff`);
      const data = await response.json();
      setSecurityStaff(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching security staff:', error);
      setLoading(false);
    }
  };

  const handleAddMember = async () => {
    if (!newMember.name.trim() || !newMember.employee_id.trim()) {
      alert('Please fill in required fields');
      return;
    }

    try {
      const response = await fetch(`${BACKEND_URL}/api/security-staff`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMember)
      });

      if (response.ok) {
        await fetchSecurityStaff();
        setIsAddMemberOpen(false);
        setNewMember({
          name: '',
          employee_id: '',
          phone: '',
          email: '',
          shift: 'morning',
          department_assigned: ''
        });
      }
    } catch (error) {
      console.error('Error adding security staff:', error);
    }
  };

  const handleUpdateStatus = async (staffId, newStatus) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/security-staff/${staffId}?status=${newStatus}`, {
        method: 'PUT'
      });

      if (response.ok) {
        await fetchSecurityStaff();
        if (selectedMember && selectedMember.id === staffId) {
          setSelectedMember({ ...selectedMember, status: newStatus });
        }
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const filteredStaff = securityStaff.filter(member =>
    member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.employee_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.department_assigned.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const statusColors = {
    'available': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    'on-duty': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    'off-duty': 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400',
  };

  const shiftColors = {
    'morning': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    'evening': 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    'night': 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full" data-testid="loading">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-6"
      data-testid="team-page"
    >
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Security Team</h1>
        <p className="text-muted-foreground mt-1">Manage security guards and communication</p>
      </div>

      <Card className="p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <Input
            type="text"
            placeholder="Search security staff..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-xs"
            data-testid="search-team-input"
          />
          <div className="flex items-center gap-2">
            <div className="flex border border-border rounded-md">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="rounded-r-none"
                data-testid="grid-view-button"
              >
                <Grid3x3 className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="rounded-l-none"
                data-testid="list-view-button"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
            <Button onClick={() => setIsAddMemberOpen(true)} data-testid="add-member-button">
              <Plus className="w-4 h-4 mr-2" />
              Add Guard
            </Button>
          </div>
        </div>

        {/* Grid View */}
        {viewMode === 'grid' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredStaff.map((member, idx) => (
              <motion.div
                key={member.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.04, duration: 0.22 }}
                whileHover={{ y: -4 }}
                data-testid={`team-member-${member.id}`}
              >
                <Card className="p-5 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600">
                        <Shield className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold">{member.name}</h3>
                        <p className="text-xs text-muted-foreground">{member.employee_id}</p>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-background">
                        <DropdownMenuItem onClick={() => {
                          setSelectedMember(member);
                          setIsProfileOpen(true);
                        }} data-testid={`view-profile-${member.id}`}>
                          View Profile
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUpdateStatus(member.id, 'on-duty')}>
                          Mark On Duty
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUpdateStatus(member.id, 'available')}>
                          Mark Available
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Users className="w-3.5 h-3.5" />
                      <span>{member.department_assigned}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Mail className="w-3.5 h-3.5" />
                      <span>{member.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Phone className="w-3.5 h-3.5" />
                      <span>{member.phone}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mb-3">
                    <Badge variant="secondary" className={`text-xs ${shiftColors[member.shift]}`}>
                      <Clock className="w-3 h-3 mr-1" />
                      {member.shift}
                    </Badge>
                  </div>

                  <div className="pt-3 border-t border-border">
                    <Badge variant="secondary" className={`text-xs ${statusColors[member.status]}`}>
                      {member.status}
                    </Badge>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* List View */}
        {viewMode === 'list' && (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Employee ID</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Shift</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStaff.map((member, idx) => (
                  <motion.tr
                    key={member.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.22 }}
                    className="border-t border-border hover:bg-accent/50 transition-colors"
                    data-testid={`team-member-row-${member.id}`}
                  >
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600">
                          <Shield className="w-4 h-4 text-white" />
                        </div>
                        <span>{member.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{member.employee_id}</TableCell>
                    <TableCell className="text-sm">{member.department_assigned}</TableCell>
                    <TableCell className="text-sm">{member.email}</TableCell>
                    <TableCell className="text-sm">{member.phone}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={`text-xs ${shiftColors[member.shift]}`}>
                        {member.shift}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={`text-xs ${statusColors[member.status]}`}>
                        {member.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" data-testid={`team-member-menu-${member.id}`}>
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-background">
                          <DropdownMenuItem onClick={() => {
                            setSelectedMember(member);
                            setIsProfileOpen(true);
                          }}>
                            View Profile
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleUpdateStatus(member.id, 'on-duty')}>
                            Mark On Duty
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleUpdateStatus(member.id, 'available')}>
                            Mark Available
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {filteredStaff.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No security staff found</p>
          </div>
        )}
      </Card>

      {/* Add Member Dialog */}
      <Dialog open={isAddMemberOpen} onOpenChange={setIsAddMemberOpen}>
        <DialogContent className="max-w-2xl" data-testid="add-member-dialog">
          <DialogHeader>
            <DialogTitle>Add Security Guard</DialogTitle>
            <DialogDescription>
              Add a new security staff member to the team
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold mb-2 block">Full Name *</label>
                <Input
                  value={newMember.name}
                  onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                  placeholder="e.g., Rajesh Kumar"
                  data-testid="new-member-name"
                />
              </div>
              <div>
                <label className="text-sm font-semibold mb-2 block">Employee ID *</label>
                <Input
                  value={newMember.employee_id}
                  onChange={(e) => setNewMember({ ...newMember, employee_id: e.target.value })}
                  placeholder="e.g., SEC001"
                  data-testid="new-member-id"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold mb-2 block">Email</label>
                <Input
                  type="email"
                  value={newMember.email}
                  onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                  placeholder="rajesh@college.edu"
                  data-testid="new-member-email"
                />
              </div>
              <div>
                <label className="text-sm font-semibold mb-2 block">Phone</label>
                <Input
                  type="tel"
                  value={newMember.phone}
                  onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                  placeholder="+91-9876543210"
                  data-testid="new-member-phone"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold mb-2 block">Shift</label>
                <Select value={newMember.shift} onValueChange={(value) => setNewMember({ ...newMember, shift: value })}>
                  <SelectTrigger className="bg-background" data-testid="new-member-shift">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-background">
                    <SelectItem value="morning">Morning</SelectItem>
                    <SelectItem value="evening">Evening</SelectItem>
                    <SelectItem value="night">Night</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-semibold mb-2 block">Department Assigned</label>
                <Input
                  value={newMember.department_assigned}
                  onChange={(e) => setNewMember({ ...newMember, department_assigned: e.target.value })}
                  placeholder="e.g., Main Gate, CSE Block"
                  data-testid="new-member-department"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddMemberOpen(false)} data-testid="cancel-add-member">
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button onClick={handleAddMember} data-testid="confirm-add-member">
              <Plus className="w-4 h-4 mr-2" />
              Add Guard
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Profile Dialog */}
      <Dialog open={isProfileOpen} onOpenChange={setIsProfileOpen}>
        <DialogContent className="max-w-2xl" data-testid="profile-dialog">
          {selectedMember && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-4">
                  <div className="p-4 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600">
                    <Shield className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <DialogTitle>{selectedMember.name}</DialogTitle>
                    <DialogDescription>{selectedMember.employee_id}</DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold mb-1 block">Department</label>
                    <p className="text-sm text-muted-foreground">{selectedMember.department_assigned}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold mb-1 block">Shift</label>
                    <Badge variant="secondary" className={`${shiftColors[selectedMember.shift]}`}>
                      {selectedMember.shift}
                    </Badge>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold mb-1 block">Contact Information</label>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail className="w-4 h-4" />
                      <span>{selectedMember.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone className="w-4 h-4" />
                      <span>{selectedMember.phone}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold mb-1 block">Current Status</label>
                  <Badge variant="secondary" className={`${statusColors[selectedMember.status]}`}>
                    {selectedMember.status}
                  </Badge>
                </div>

                <div className="border-t border-border pt-4">
                  <label className="text-sm font-semibold mb-2 block">Quick Actions</label>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleUpdateStatus(selectedMember.id, 'on-duty')}>
                      Mark On Duty
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleUpdateStatus(selectedMember.id, 'available')}>
                      Mark Available
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleUpdateStatus(selectedMember.id, 'off-duty')}>
                      Mark Off Duty
                    </Button>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button onClick={() => setIsProfileOpen(false)} data-testid="close-profile">
                  Close
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
};

export default Team;
