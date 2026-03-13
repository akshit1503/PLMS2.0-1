import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Download, Calendar, Car, MapPin } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Progress } from '../components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Reports = () => {
  const [timeRange, setTimeRange] = useState('today');
  const [dailyReport, setDailyReport] = useState(null);
  const [departmentReport, setDepartmentReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, [timeRange]);

  const fetchReports = async () => {
    try {
      const [dailyRes, deptRes] = await Promise.all([
        fetch(`${BACKEND_URL}/api/reports/daily`),
        fetch(`${BACKEND_URL}/api/reports/department-wise`)
      ]);

      const daily = await dailyRes.json();
      const dept = await deptRes.json();

      setDailyReport(daily);
      setDepartmentReport(dept);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching reports:', error);
      setLoading(false);
    }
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
      data-testid="reports-page"
    >
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Parking Analytics</h1>
        <p className="text-muted-foreground mt-1">Vehicle traffic and usage reports</p>
      </div>

      <Card className="p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-muted-foreground" />
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[180px] bg-background" data-testid="time-range-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-background">
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button variant="outline" data-testid="export-button">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>

        {dailyReport && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              whileHover={{ y: -2 }}
              data-testid="vehicles-entered-card"
            >
              <Card className="p-5 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-3">
                  <Car className="w-5 h-5 text-green-600" />
                  <TrendingUp className="w-4 h-4 text-status-success" />
                </div>
                <p className="text-sm text-muted-foreground mb-2">Vehicles Entered</p>
                <p className="text-3xl font-bold tracking-tight">{dailyReport.vehicles_entered}</p>
                <p className="text-xs text-status-success mt-2">Today's entries</p>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.04, duration: 0.22 }}
              whileHover={{ y: -2 }}
              data-testid="vehicles-exited-card"
            >
              <Card className="p-5 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-3">
                  <Car className="w-5 h-5 text-red-600" />
                </div>
                <p className="text-sm text-muted-foreground mb-2">Vehicles Exited</p>
                <p className="text-3xl font-bold tracking-tight">{dailyReport.vehicles_exited}</p>
                <p className="text-xs text-muted-foreground mt-2">Today's exits</p>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08, duration: 0.22 }}
              whileHover={{ y: -2 }}
              data-testid="currently-inside-card"
            >
              <Card className="p-5 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-3">
                  <MapPin className="w-5 h-5 text-blue-600" />
                </div>
                <p className="text-sm text-muted-foreground mb-2">Currently Inside</p>
                <p className="text-3xl font-bold tracking-tight">{dailyReport.currently_inside}</p>
                <p className="text-xs text-muted-foreground mt-2">Active vehicles</p>
              </Card>
            </motion.div>
          </div>
        )}

        {departmentReport && (
          <div className="border-t border-border pt-6">
            <h3 className="text-base font-semibold mb-4">Department-wise Usage</h3>
            <div className="space-y-4">
              {departmentReport.departments.map((dept, idx) => (
                <motion.div
                  key={dept._id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.22 }}
                  className="space-y-2"
                  data-testid={`dept-report-${dept._id}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{dept._id}</span>
                    <div className="text-right">
                      <span className="text-sm font-semibold">{dept.currently_inside}</span>
                      <span className="text-xs text-muted-foreground"> / {dept.total_vehicles} total</span>
                    </div>
                  </div>
                  <Progress 
                    value={(dept.currently_inside / dept.total_vehicles) * 100} 
                    className="h-2" 
                  />
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </motion.div>
  );
};

export default Reports;
