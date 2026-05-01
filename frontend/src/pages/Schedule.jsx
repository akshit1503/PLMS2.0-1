import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, X, Shield, Clock } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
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

const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const Schedule = () => {
  const [schedules, setSchedules] = useState([]);
  const [securityStaff, setSecurityStaff] = useState([]);
  const [currentWeekStart, setCurrentWeekStart] = useState(() => getWeekStart(new Date()));
  const [isAddScheduleOpen, setIsAddScheduleOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [newSchedule, setNewSchedule] = useState({
    staff_id: '',
    staff_name: '',
    date: '',
    shift: 'morning',
    start_time: '06:00',
    end_time: '14:00',
    department: ''
  });

  function getWeekStart(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  }

  useEffect(() => {
    fetchSecurityStaff();
    fetchSchedules();
  }, [currentWeekStart]);

  const fetchSecurityStaff = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/security-staff`);
      const data = await response.json();
      setSecurityStaff(data);
    } catch (error) {
      console.error('Error fetching security staff:', error);
    }
  };

  const fetchSchedules = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/duty-schedules`);
      const data = await response.json();
      setSchedules(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching schedules:', error);
      setLoading(false);
    }
  };

  const handleCreateSchedule = async () => {
    if (!newSchedule.staff_id || !newSchedule.date) {
      alert('Please fill in required fields');
      return;
    }

    try {
      const response = await fetch(`${BACKEND_URL}/api/duty-schedules`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSchedule)
      });

      if (response.ok) {
        await fetchSchedules();
        setIsAddScheduleOpen(false);
        setNewSchedule({
          staff_id: '',
          staff_name: '',
          date: '',
          shift: 'morning',
          start_time: '06:00',
          end_time: '14:00',
          department: ''
        });
      }
    } catch (error) {
      console.error('Error creating schedule:', error);
    }
  };

  const handleStaffChange = (staffId) => {
    const staff = securityStaff.find(s => s.id === staffId);
    if (staff) {
      setNewSchedule({
        ...newSchedule,
        staff_id: staffId,
        staff_name: staff.name,
        department: staff.department_assigned
      });
    }
  };

  const handleShiftChange = (shift) => {
    const shiftTimes = {
      morning: { start: '06:00', end: '14:00' },
      evening: { start: '14:00', end: '22:00' },
      night: { start: '22:00', end: '06:00' }
    };
    setNewSchedule({
      ...newSchedule,
      shift,
      start_time: shiftTimes[shift].start,
      end_time: shiftTimes[shift].end
    });
  };

  const getWeekDates = () => {
    const dates = [];
    const weekStart = new Date(currentWeekStart);
    for (let i = 0; i < 7; i++) {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const weekDates = getWeekDates();

  const formatWeekRange = () => {
    const start = weekDates[0];
    const end = weekDates[6];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    const startMonth = monthNames[start.getMonth()];
    const endMonth = monthNames[end.getMonth()];
    const startDate = start.getDate();
    const endDate = end.getDate();
    const year = end.getFullYear();

    if (startMonth === endMonth) {
      return `${startMonth} ${startDate} - ${endDate}, ${year}`;
    } else {
      return `${startMonth} ${startDate} - ${endMonth} ${endDate}, ${year}`;
    }
  };

  const handlePreviousWeek = () => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(newStart.getDate() - 7);
    setCurrentWeekStart(newStart);
  };

  const handleNextWeek = () => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(newStart.getDate() + 7);
    setCurrentWeekStart(newStart);
  };

  const handleToday = () => {
    setCurrentWeekStart(getWeekStart(new Date()));
  };

  const getSchedulesByDate = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    return schedules.filter(schedule => schedule.date === dateStr);
  };

  const shiftColors = {
    morning: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border-l-4 border-yellow-500',
    evening: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-l-4 border-orange-500',
    night: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 border-l-4 border-indigo-500',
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
      data-testid="schedule-page"
    >
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Faculty Class Schedule</h1>
        <p className="text-muted-foreground mt-1">Manage faculty class assignments and schedules</p>
      </div>

      <Card className="p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={handlePreviousWeek} data-testid="prev-week">
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <h3 className="text-base sm:text-lg font-semibold min-w-[200px] text-center">{formatWeekRange()}</h3>
            <Button variant="ghost" size="icon" onClick={handleNextWeek} data-testid="next-week">
              <ChevronRight className="w-5 h-5" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleToday} data-testid="today-button">
              Today
            </Button>
          </div>
          <Button onClick={() => setIsAddScheduleOpen(true)} data-testid="add-schedule-button">
            <Plus className="w-4 h-4 mr-2" />
            Add Schedule
          </Button>
        </div>

        <div className="grid grid-cols-7 gap-3">
          {weekDays.map((day, idx) => {
            const date = weekDates[idx];
            const isToday = new Date().toDateString() === date.toDateString();
            const daySchedules = getSchedulesByDate(date);
            
            return (
              <motion.div
                key={day}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04, duration: 0.22 }}
                className="min-h-[400px]"
              >
                <div className={`bg-accent rounded-t-lg p-3 border-b border-border ${isToday ? 'bg-primary/10 border-primary' : ''}`}>
                  <h3 className="text-sm font-semibold text-center">{day}</h3>
                  <p className={`text-xs text-center mt-1 ${isToday ? 'text-primary font-semibold' : 'text-muted-foreground'}`}>
                    {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                </div>
                <div 
                  className="bg-card border border-border border-t-0 rounded-b-lg p-2 space-y-2 min-h-[360px]"
                  data-testid={`schedule-day-${day.toLowerCase()}`}
                >
                  {daySchedules.map((schedule) => (
                    <motion.div
                      key={schedule.id}
                      whileHover={{ scale: 1.02 }}
                      className={`p-2 rounded ${shiftColors[schedule.shift]} cursor-pointer transition-all`}
                      data-testid={`schedule-${schedule.id}`}
                    >
                      <div className="flex items-center gap-1 mb-1">
                        <Shield className="w-3 h-3" />
                        <div className="text-xs font-medium">{schedule.staff_name}</div>
                      </div>
                      <div className="flex items-center gap-1 text-xs opacity-80">
                        <Clock className="w-3 h-3" />
                        <span>{schedule.start_time} - {schedule.end_time}</span>
                      </div>
                      <div className="text-xs opacity-70 mt-1">{schedule.department}</div>
                      <Badge variant="secondary" className="text-xs mt-1">
                        {schedule.shift}
                      </Badge>
                    </motion.div>
                  ))}
                  {daySchedules.length === 0 && (
                    <div className="flex items-center justify-center h-full text-muted-foreground text-sm py-8">
                      No schedules
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </Card>

      {/* Staff Availability Summary */}
      <div className="grid grid-cols-12 gap-6">
        <Card className="col-span-12 lg:col-span-6 p-6 shadow-sm">
          <h3 className="text-base font-semibold mb-4">Faculty Members</h3>
          <div className="space-y-3">
            {securityStaff.map((staff, idx) => (
              <motion.div
                key={staff.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.04, duration: 0.22 }}
                className="flex items-center justify-between p-3 rounded-md border border-border hover:bg-accent/30 transition-colors"
                data-testid={`staff-${staff.id}`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Shield className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{staff.name}</p>
                    <p className="text-xs text-muted-foreground">{staff.employee_id} • {staff.department_assigned}</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant="secondary" className="text-xs mb-1">
                    {staff.shift} shift
                  </Badge>
                  <p className="text-xs text-muted-foreground">{staff.phone}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </Card>

        <Card className="col-span-12 lg:col-span-6 p-6 shadow-sm">
          <h3 className="text-base font-semibold mb-4">Shift Distribution</h3>
          <div className="space-y-4">
            {['morning', 'evening', 'night'].map((shift, idx) => {
              const count = securityStaff.filter(s => s.shift === shift).length;
              return (
                <motion.div
                  key={shift}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.22 }}
                  className="p-4 rounded-lg bg-accent"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium capitalize">{shift} Shift</span>
                    <span className="text-sm text-muted-foreground">{count} guards</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {shift === 'morning' && '06:00 AM - 02:00 PM'}
                    {shift === 'evening' && '02:00 PM - 10:00 PM'}
                    {shift === 'night' && '10:00 PM - 06:00 AM'}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Add Schedule Dialog */}
      <Dialog open={isAddScheduleOpen} onOpenChange={setIsAddScheduleOpen}>
        <DialogContent className="max-w-2xl" data-testid="add-schedule-dialog">
          <DialogHeader>
            <DialogTitle>Add Duty Schedule</DialogTitle>
            <DialogDescription>
              Assign security guard to a shift
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-semibold mb-2 block">Faculty Member *</label>
              <Select value={newSchedule.staff_id} onValueChange={handleStaffChange}>
                <SelectTrigger className="bg-background" data-testid="new-schedule-staff">
                    <SelectValue placeholder="Select faculty member" />
                </SelectTrigger>
                <SelectContent className="bg-background">
                  {securityStaff.map(staff => (
                    <SelectItem key={staff.id} value={staff.id}>
                      {staff.name} - {staff.employee_id} ({staff.shift} shift)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold mb-2 block">Date *</label>
                <Input
                  type="date"
                  value={newSchedule.date}
                  onChange={(e) => setNewSchedule({ ...newSchedule, date: e.target.value })}
                  data-testid="new-schedule-date"
                />
              </div>
              <div>
                <label className="text-sm font-semibold mb-2 block">Shift</label>
                <Select value={newSchedule.shift} onValueChange={handleShiftChange}>
                  <SelectTrigger className="bg-background" data-testid="new-schedule-shift">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-background">
                    <SelectItem value="morning">Morning (06:00 - 14:00)</SelectItem>
                    <SelectItem value="evening">Evening (14:00 - 22:00)</SelectItem>
                    <SelectItem value="night">Night (22:00 - 06:00)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold mb-2 block">Start Time</label>
                <Input
                  type="time"
                  value={newSchedule.start_time}
                  onChange={(e) => setNewSchedule({ ...newSchedule, start_time: e.target.value })}
                  data-testid="new-schedule-start"
                />
              </div>
              <div>
                <label className="text-sm font-semibold mb-2 block">End Time</label>
                <Input
                  type="time"
                  value={newSchedule.end_time}
                  onChange={(e) => setNewSchedule({ ...newSchedule, end_time: e.target.value })}
                  data-testid="new-schedule-end"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold mb-2 block">Department</label>
              <Input
                value={newSchedule.department}
                onChange={(e) => setNewSchedule({ ...newSchedule, department: e.target.value })}
                placeholder="e.g., Main Gate, CSE Block"
                data-testid="new-schedule-department"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddScheduleOpen(false)} data-testid="cancel-add-schedule">
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button onClick={handleCreateSchedule} data-testid="confirm-add-schedule">
              <Plus className="w-4 h-4 mr-2" />
              Add Schedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
};

export default Schedule;
