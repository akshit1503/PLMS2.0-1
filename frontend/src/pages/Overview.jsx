import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Car, TrendingUp, AlertTriangle, Activity, MapPin, Users, Clock, Gauge } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Overview = () => {
  const navigate = useNavigate();
  
  const [stats, setStats] = useState({
    vehiclesInside: 0,
    vehiclesExitedToday: 0,
    totalSpots: 0,
    occupiedSpots: 0,
    availableSpots: 0,
    occupancyRate: 0
  });

  const [recentVehicles, setRecentVehicles] = useState([]);
  const [speedWarnings, setSpeedWarnings] = useState([]);
  const [departmentStats, setDepartmentStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch vehicle stats
      const vehicleStatsRes = await fetch(`${BACKEND_URL}/api/vehicles/stats`);
      const vehicleStats = await vehicleStatsRes.json();

      // Fetch parking stats
      const parkingStatsRes = await fetch(`${BACKEND_URL}/api/parking-spots/stats`);
      const parkingStats = await parkingStatsRes.json();

      // Fetch recent vehicles
      const vehiclesRes = await fetch(`${BACKEND_URL}/api/vehicles?status=inside`);
      const vehicles = await vehiclesRes.json();

      setStats({
        vehiclesInside: vehicleStats.vehicles_inside,
        vehiclesExitedToday: vehicleStats.vehicles_exited_today,
        totalSpots: parkingStats.total_spots,
        occupiedSpots: parkingStats.occupied_spots,
        availableSpots: parkingStats.available_spots,
        occupancyRate: parkingStats.occupancy_rate
      });

      // Get recent 10 vehicles
      const sortedVehicles = vehicles.sort((a, b) => 
        new Date(b.entry_time) - new Date(a.entry_time)
      ).slice(0, 10);
      setRecentVehicles(sortedVehicles);

      // Filter speed warnings (>20 kmph)
      const warnings = vehicles.filter(v => v.speed && v.speed > 20).slice(0, 5);
      setSpeedWarnings(warnings);

      // Department stats
      setDepartmentStats(vehicleStats.department_wise || []);

      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDuration = (entryTime) => {
    const now = new Date();
    const entry = new Date(entryTime);
    const diffMs = now - entry;
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${diffHrs}h ${diffMins}m`;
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
      className="space-y-4 sm:space-y-6"
      data-testid="overview-page"
    >
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Real-Time Monitoring</h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-1">Live parking lot status and vehicle tracking</p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6" data-testid="kpi-strip">
        <Card className="p-5 shadow-sm hover:shadow-md transition-all cursor-pointer" onClick={() => navigate('/reports')} data-testid="vehicles-inside-card">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <Car className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
              Live
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mb-1">Vehicles Inside</p>
          <p className="text-3xl font-bold tracking-tight">{stats.vehiclesInside}</p>
          <p className="text-xs text-muted-foreground mt-2">
            {stats.vehiclesExitedToday} exited today
          </p>
        </Card>

        <Card className="p-5 shadow-sm hover:shadow-md transition-all cursor-pointer" onClick={() => navigate('/reports')} data-testid="occupancy-card">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
              <Activity className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <TrendingUp className="w-4 h-4 text-status-success" />
          </div>
          <p className="text-sm text-muted-foreground mb-1">Occupancy Rate</p>
          <p className="text-3xl font-bold tracking-tight">{stats.occupancyRate}%</p>
          <Progress value={stats.occupancyRate} className="mt-2 h-1.5" />
        </Card>

        <Card className="p-5 shadow-sm hover:shadow-md transition-all cursor-pointer" data-testid="available-spots-card">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
              <MapPin className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <p className="text-sm text-muted-foreground mb-1">Available Spots</p>
          <p className="text-3xl font-bold tracking-tight">{stats.availableSpots}</p>
          <p className="text-xs text-muted-foreground mt-2">
            of {stats.totalSpots} total spots
          </p>
        </Card>

        <Card className="p-5 shadow-sm hover:shadow-md transition-all cursor-pointer" onClick={() => navigate('/tasks')} data-testid="speed-warnings-card">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            {speedWarnings.length > 0 && (
              <Badge variant="destructive">{speedWarnings.length}</Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mb-1">Speed Warnings</p>
          <p className="text-3xl font-bold tracking-tight">{speedWarnings.length}</p>
          <p className="text-xs text-muted-foreground mt-2">
            Vehicles exceeding 20 kmph
          </p>
        </Card>
      </div>

      {/* Speed Warnings Alert */}
      {speedWarnings.length > 0 && (
        <Card className="p-4 border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/20" data-testid="speed-warnings-alert">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-red-900 dark:text-red-100 mb-2">Speed Limit Violations Detected</h3>
              <div className="space-y-1">
                {speedWarnings.map((vehicle) => (
                  <p key={vehicle.id} className="text-sm text-red-800 dark:text-red-200">
                    • {vehicle.license_plate} - {vehicle.speed} kmph in {vehicle.department} zone
                  </p>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-12 gap-6" data-testid="main-content">
        {/* Recent Vehicle Entries */}
        <Card className="col-span-12 lg:col-span-7 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Car className="w-5 h-5 text-primary" />
              Recent Vehicle Entries
            </h2>
            <Button variant="outline" size="sm" onClick={() => navigate('/reports')}>
              View All
            </Button>
          </div>

          <div className="space-y-2">
            {recentVehicles.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No vehicles currently inside
              </div>
            ) : (
              recentVehicles.map((vehicle, idx) => (
                <motion.div
                  key={vehicle.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.22 }}
                  className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                  data-testid={`vehicle-${vehicle.id}`}
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Car className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{vehicle.license_plate}</p>
                      <p className="text-xs text-muted-foreground">
                        {vehicle.owner_name} • {vehicle.department}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant="secondary" className="text-xs mb-1">
                      {vehicle.parking_spot || 'No spot'}
                    </Badge>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatTime(vehicle.entry_time)}
                    </p>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </Card>

        {/* Department-wise Statistics */}
        <Card className="col-span-12 lg:col-span-5 p-6 shadow-sm">
          <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Department-wise Parking
          </h2>

          <div className="space-y-3">
            {departmentStats.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">
                No department data available
              </div>
            ) : (
              departmentStats.map((dept, idx) => (
                <motion.div
                  key={dept._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.22 }}
                  className="space-y-2"
                  data-testid={`dept-${dept._id}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{dept._id}</span>
                    <span className="text-sm text-muted-foreground">{dept.count} vehicles</span>
                  </div>
                  <Progress value={(dept.count / stats.vehiclesInside) * 100} className="h-2" />
                </motion.div>
              ))
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-border">
            <Button variant="outline" className="w-full" onClick={() => navigate('/reports')}>
              View Detailed Reports
            </Button>
          </div>
        </Card>
      </div>

      {/* Parking Lot Visual (Simplified) */}
      <Card className="p-6 shadow-sm">
        <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary" />
          Parking Zones Overview
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {['Zone A', 'Zone B', 'Zone C', 'Zone D'].map((zone, idx) => {
            const zoneOccupancy = Math.floor(Math.random() * 100); // Mock data
            return (
              <motion.div
                key={zone}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.04, duration: 0.22 }}
                className="p-4 rounded-lg border border-border hover:border-primary transition-colors cursor-pointer"
                data-testid={`zone-${zone.toLowerCase().replace(' ', '-')}`}
              >
                <p className="text-sm font-medium mb-2">{zone}</p>
                <p className="text-2xl font-bold mb-2">{zoneOccupancy}%</p>
                <Progress value={zoneOccupancy} className="h-1.5" />
                <p className="text-xs text-muted-foreground mt-2">
                  {zoneOccupancy > 80 ? 'High' : zoneOccupancy > 50 ? 'Medium' : 'Low'} occupancy
                </p>
              </motion.div>
            );
          })}
        </div>
      </Card>
    </motion.div>
  );
};

export default Overview;
