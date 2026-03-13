import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Filter, Search, X, Calendar, User, MapPin, Shield } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { Badge } from '../components/ui/badge';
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

const Tasks = () => {
  const [events, setEvents] = useState([]);
  const [securityStaff, setSecurityStaff] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [newEvent, setNewEvent] = useState({
    title: '',
    visitor_type: 'VIP',
    visitor_name: '',
    department: '',
    event_date: '',
    event_time: '',
    reserved_spots: '',
    assigned_security: '',
    notes: ''
  });

  useEffect(() => {
    fetchEvents();
    fetchSecurityStaff();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/events`);
      const data = await response.json();
      setEvents(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching events:', error);
      setLoading(false);
    }
  };

  const fetchSecurityStaff = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/security-staff`);
      const data = await response.json();
      setSecurityStaff(data);
    } catch (error) {
      console.error('Error fetching security staff:', error);
    }
  };

  const handleCreateEvent = async () => {
    if (!newEvent.title.trim() || !newEvent.visitor_name.trim()) {
      alert('Please fill in required fields');
      return;
    }

    try {
      const eventData = {
        ...newEvent,
        reserved_spots: newEvent.reserved_spots ? newEvent.reserved_spots.split(',').map(s => s.trim()) : []
      };

      const response = await fetch(`${BACKEND_URL}/api/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData)
      });

      if (response.ok) {
        await fetchEvents();
        setIsCreateDialogOpen(false);
        setNewEvent({
          title: '',
          visitor_type: 'VIP',
          visitor_name: '',
          department: '',
          event_date: '',
          event_time: '',
          reserved_spots: '',
          assigned_security: '',
          notes: ''
        });
      }
    } catch (error) {
      console.error('Error creating event:', error);
    }
  };

  const handleStatusChange = async (eventId, newStatus) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/events/${eventId}?status=${newStatus}`, {
        method: 'PUT'
      });

      if (response.ok) {
        await fetchEvents();
        if (selectedEvent && selectedEvent.id === eventId) {
          setSelectedEvent({ ...selectedEvent, status: newStatus });
        }
      }
    } catch (error) {
      console.error('Error updating event status:', error);
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;

    try {
      const response = await fetch(`${BACKEND_URL}/api/events/${eventId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        await fetchEvents();
        setIsDetailDialogOpen(false);
      }
    } catch (error) {
      console.error('Error deleting event:', error);
    }
  };

  const filteredEvents = events.filter(event => {
    const matchesSearch = 
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.visitor_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.department.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'all' || event.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const statusColors = {
    'scheduled': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    'in-progress': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    'completed': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  };

  const visitorTypeColors = {
    'VIP': 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    'Examiner': 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    'Guest': 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400',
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
      data-testid="tasks-page"
    >
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">VIP & Examiner Events</h1>
        <p className="text-muted-foreground mt-1">Schedule and manage special visitor parking</p>
      </div>

      <Card className="p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
          <div className="flex items-center gap-3 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="event-search-input"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[140px] bg-background" data-testid="filter-button">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter" />
              </SelectTrigger>
              <SelectContent className="bg-background">
                <SelectItem value="all">All Events</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="create-event-button">
            <Plus className="w-4 h-4 mr-2" />
            Schedule Event
          </Button>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[30%]">Event</TableHead>
                <TableHead>Visitor</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Security</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEvents.map((event, idx) => (
                <motion.tr
                  key={event.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.22 }}
                  className="border-t border-border hover:bg-accent/50 transition-colors cursor-pointer"
                  onClick={() => {
                    setSelectedEvent(event);
                    setIsDetailDialogOpen(true);
                  }}
                  data-testid={`event-row-${event.id}`}
                >
                  <TableCell className="font-medium">{event.title}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">{event.visitor_name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={`text-xs ${visitorTypeColors[event.visitor_type]}`}>
                      {event.visitor_type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span>{event.event_date} {event.event_time}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{event.department}</TableCell>
                  <TableCell>
                    {event.assigned_security ? (
                      <div className="flex items-center gap-2 text-sm">
                        <Shield className="w-4 h-4 text-muted-foreground" />
                        <span>{event.assigned_security}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">Not assigned</span>
                    )}
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Select value={event.status} onValueChange={(value) => handleStatusChange(event.id, value)}>
                      <SelectTrigger className="w-[130px] h-7 bg-background border-0 focus:ring-0" data-testid={`status-dropdown-${event.id}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-background">
                        <SelectItem value="scheduled">Scheduled</SelectItem>
                        <SelectItem value="in-progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        </div>

        {filteredEvents.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No events found</p>
          </div>
        )}
      </Card>

      {/* Create Event Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="create-event-dialog">
          <DialogHeader>
            <DialogTitle>Schedule New Event</DialogTitle>
            <DialogDescription>
              Create a new VIP/Examiner visit with reserved parking
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-semibold mb-2 block">Event Title *</label>
              <Input
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                placeholder="e.g., Vice Chancellor Visit"
                data-testid="new-event-title"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold mb-2 block">Visitor Type</label>
                <Select value={newEvent.visitor_type} onValueChange={(value) => setNewEvent({ ...newEvent, visitor_type: value })}>
                  <SelectTrigger className="bg-background" data-testid="new-event-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-background">
                    <SelectItem value="VIP">VIP</SelectItem>
                    <SelectItem value="Examiner">Examiner</SelectItem>
                    <SelectItem value="Guest">Guest</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-semibold mb-2 block">Visitor Name *</label>
                <Input
                  value={newEvent.visitor_name}
                  onChange={(e) => setNewEvent({ ...newEvent, visitor_name: e.target.value })}
                  placeholder="e.g., Dr. Rajesh Gupta"
                  data-testid="new-event-visitor"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold mb-2 block">Event Date</label>
                <Input
                  type="date"
                  value={newEvent.event_date}
                  onChange={(e) => setNewEvent({ ...newEvent, event_date: e.target.value })}
                  data-testid="new-event-date"
                />
              </div>
              <div>
                <label className="text-sm font-semibold mb-2 block">Event Time</label>
                <Input
                  type="time"
                  value={newEvent.event_time}
                  onChange={(e) => setNewEvent({ ...newEvent, event_time: e.target.value })}
                  data-testid="new-event-time"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold mb-2 block">Department</label>
              <Select value={newEvent.department} onValueChange={(value) => setNewEvent({ ...newEvent, department: value })}>
                <SelectTrigger className="bg-background" data-testid="new-event-department">
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent className="bg-background">
                  <SelectItem value="Administration">Administration</SelectItem>
                  <SelectItem value="CSE">CSE</SelectItem>
                  <SelectItem value="ECE">ECE</SelectItem>
                  <SelectItem value="ME">ME</SelectItem>
                  <SelectItem value="Civil">Civil</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-semibold mb-2 block">Reserved Parking Spots</label>
              <Input
                value={newEvent.reserved_spots}
                onChange={(e) => setNewEvent({ ...newEvent, reserved_spots: e.target.value })}
                placeholder="e.g., A-Faculty-1, A-Faculty-2 (comma-separated)"
                data-testid="new-event-spots"
              />
            </div>

            <div>
              <label className="text-sm font-semibold mb-2 block">Assign Security</label>
              <Select value={newEvent.assigned_security} onValueChange={(value) => setNewEvent({ ...newEvent, assigned_security: value })}>
                <SelectTrigger className="bg-background" data-testid="new-event-security">
                  <SelectValue placeholder="Select security staff" />
                </SelectTrigger>
                <SelectContent className="bg-background">
                  {securityStaff.map(staff => (
                    <SelectItem key={staff.id} value={staff.name}>{staff.name} - {staff.shift}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-semibold mb-2 block">Notes</label>
              <Textarea
                value={newEvent.notes}
                onChange={(e) => setNewEvent({ ...newEvent, notes: e.target.value })}
                placeholder="Additional notes or instructions"
                rows={3}
                data-testid="new-event-notes"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)} data-testid="cancel-create-event">
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button onClick={handleCreateEvent} data-testid="confirm-create-event">
              <Plus className="w-4 h-4 mr-2" />
              Schedule Event
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Event Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-2xl" data-testid="event-detail-dialog">
          {selectedEvent && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedEvent.title}</DialogTitle>
                <DialogDescription>Event details and information</DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold mb-1 block">Visitor Type</label>
                    <Badge variant="secondary" className={`${visitorTypeColors[selectedEvent.visitor_type]}`}>
                      {selectedEvent.visitor_type}
                    </Badge>
                  </div>
                  <div>
                    <label className="text-sm font-semibold mb-1 block">Status</label>
                    <Badge variant="secondary" className={`${statusColors[selectedEvent.status]}`}>
                      {selectedEvent.status}
                    </Badge>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold mb-1 block">Visitor Name</label>
                  <p className="text-sm text-muted-foreground">{selectedEvent.visitor_name}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold mb-1 block">Date</label>
                    <p className="text-sm text-muted-foreground">{selectedEvent.event_date}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold mb-1 block">Time</label>
                    <p className="text-sm text-muted-foreground">{selectedEvent.event_time}</p>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold mb-1 block">Department</label>
                  <p className="text-sm text-muted-foreground">{selectedEvent.department}</p>
                </div>

                <div>
                  <label className="text-sm font-semibold mb-1 block">Reserved Parking Spots</label>
                  <div className="flex flex-wrap gap-2">
                    {selectedEvent.reserved_spots && selectedEvent.reserved_spots.length > 0 ? (
                      selectedEvent.reserved_spots.map((spot, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          <MapPin className="w-3 h-3 mr-1" />
                          {spot}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground italic">No spots reserved</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold mb-1 block">Assigned Security</label>
                  <p className="text-sm text-muted-foreground">
                    {selectedEvent.assigned_security || 'Not assigned'}
                  </p>
                </div>

                {selectedEvent.notes && (
                  <div>
                    <label className="text-sm font-semibold mb-1 block">Notes</label>
                    <p className="text-sm text-muted-foreground">{selectedEvent.notes}</p>
                  </div>
                )}

                <div className="border-t border-border pt-4 mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
                    onClick={() => handleDeleteEvent(selectedEvent.id)}
                  >
                    Delete Event
                  </Button>
                </div>
              </div>

              <DialogFooter>
                <Button onClick={() => setIsDetailDialogOpen(false)} data-testid="close-detail">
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

export default Tasks;
