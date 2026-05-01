#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for Parking Lot Management System
Tests all authentication, vehicle, parking, event, security, and report endpoints
"""

import requests
import json
import time
from datetime import datetime, timezone
import uuid

# Backend URL from environment
BACKEND_URL = "https://helm-hrops-8.preview.emergentagent.com/api"

class PLMSBackendTester:
    def __init__(self):
        self.session = requests.Session()
        self.test_results = []
        self.auth_token = None
        self.test_data = {}
        
    def log_result(self, test_name, success, message, details=None):
        """Log test result"""
        result = {
            "test": test_name,
            "success": success,
            "message": message,
            "timestamp": datetime.now().isoformat(),
            "details": details
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status}: {test_name} - {message}")
        if details and not success:
            print(f"   Details: {details}")
    
    def test_root_endpoint(self):
        """Test API root endpoint"""
        try:
            response = self.session.get(f"{BACKEND_URL}/")
            if response.status_code == 200:
                data = response.json()
                if "Parking Lot Management System" in data.get("message", ""):
                    self.log_result("Root Endpoint", True, "API root accessible")
                    return True
                else:
                    self.log_result("Root Endpoint", False, "Unexpected response message", data)
                    return False
            else:
                self.log_result("Root Endpoint", False, f"HTTP {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Root Endpoint", False, f"Connection error: {str(e)}")
            return False
    
    def test_auth_login(self):
        """Test authentication login endpoint"""
        try:
            # Test with college email
            login_data = {"email": "security.admin@college.edu"}
            response = self.session.post(f"{BACKEND_URL}/auth/login", json=login_data)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success") and "OTP sent" in data.get("message", ""):
                    # Extract OTP from message for demo
                    message = data.get("message", "")
                    if "use OTP:" in message:
                        otp = message.split("use OTP: ")[1].strip()
                        self.test_data["otp"] = otp
                        self.test_data["email"] = login_data["email"]
                        self.log_result("Auth Login", True, "OTP sent successfully")
                        return True
                    else:
                        self.log_result("Auth Login", False, "OTP not found in response", data)
                        return False
                else:
                    self.log_result("Auth Login", False, "Login failed", data)
                    return False
            else:
                self.log_result("Auth Login", False, f"HTTP {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Auth Login", False, f"Request error: {str(e)}")
            return False
    
    def test_auth_verify_otp(self):
        """Test OTP verification endpoint"""
        if not self.test_data.get("otp"):
            self.log_result("Auth OTP Verify", False, "No OTP available from login test")
            return False
            
        try:
            verify_data = {
                "email": self.test_data["email"],
                "otp": self.test_data["otp"]
            }
            response = self.session.post(f"{BACKEND_URL}/auth/verify-otp", json=verify_data)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success") and data.get("token"):
                    self.auth_token = data["token"]
                    self.test_data["user"] = data.get("user")
                    self.log_result("Auth OTP Verify", True, "OTP verification successful")
                    return True
                else:
                    self.log_result("Auth OTP Verify", False, "OTP verification failed", data)
                    return False
            else:
                self.log_result("Auth OTP Verify", False, f"HTTP {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Auth OTP Verify", False, f"Request error: {str(e)}")
            return False
    
    def test_create_vehicle_entry(self):
        """Test vehicle entry creation"""
        try:
            vehicle_data = {
                "license_plate": "KA01AB1234",
                "vehicle_type": "car",
                "department": "Computer Science",
                "owner_name": "Dr. Rajesh Kumar",
                "parking_spot": "A-101"
            }
            response = self.session.post(f"{BACKEND_URL}/vehicles", json=vehicle_data)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("id") and data.get("license_plate") == vehicle_data["license_plate"]:
                    self.test_data["vehicle_id"] = data["id"]
                    self.log_result("Vehicle Entry", True, "Vehicle entry created successfully")
                    return True
                else:
                    self.log_result("Vehicle Entry", False, "Invalid vehicle data returned", data)
                    return False
            else:
                self.log_result("Vehicle Entry", False, f"HTTP {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Vehicle Entry", False, f"Request error: {str(e)}")
            return False
    
    def test_get_vehicles(self):
        """Test get vehicles endpoint"""
        try:
            # Test get all vehicles
            response = self.session.get(f"{BACKEND_URL}/vehicles")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("Get Vehicles", True, f"Retrieved {len(data)} vehicles")
                    
                    # Test filter by status
                    response2 = self.session.get(f"{BACKEND_URL}/vehicles?status=inside")
                    if response2.status_code == 200:
                        inside_vehicles = response2.json()
                        self.log_result("Get Vehicles (Filtered)", True, f"Retrieved {len(inside_vehicles)} vehicles inside")
                        return True
                    else:
                        self.log_result("Get Vehicles (Filtered)", False, f"HTTP {response2.status_code}")
                        return False
                else:
                    self.log_result("Get Vehicles", False, "Response is not a list", data)
                    return False
            else:
                self.log_result("Get Vehicles", False, f"HTTP {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Get Vehicles", False, f"Request error: {str(e)}")
            return False
    
    def test_vehicle_stats(self):
        """Test vehicle statistics endpoint"""
        try:
            response = self.session.get(f"{BACKEND_URL}/vehicles/stats")
            
            if response.status_code == 200:
                data = response.json()
                required_fields = ["vehicles_inside", "vehicles_exited_today", "department_wise"]
                if all(field in data for field in required_fields):
                    self.log_result("Vehicle Stats", True, "Vehicle statistics retrieved successfully")
                    return True
                else:
                    self.log_result("Vehicle Stats", False, "Missing required fields", data)
                    return False
            else:
                self.log_result("Vehicle Stats", False, f"HTTP {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Vehicle Stats", False, f"Request error: {str(e)}")
            return False
    
    def test_vehicle_exit(self):
        """Test vehicle exit endpoint"""
        if not self.test_data.get("vehicle_id"):
            self.log_result("Vehicle Exit", False, "No vehicle ID available from entry test")
            return False
            
        try:
            exit_data = {"vehicle_id": self.test_data["vehicle_id"]}
            response = self.session.post(f"{BACKEND_URL}/vehicles/exit", json=exit_data)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success"):
                    self.log_result("Vehicle Exit", True, "Vehicle exit registered successfully")
                    return True
                else:
                    self.log_result("Vehicle Exit", False, "Exit registration failed", data)
                    return False
            else:
                self.log_result("Vehicle Exit", False, f"HTTP {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Vehicle Exit", False, f"Request error: {str(e)}")
            return False
    
    def test_create_parking_spot(self):
        """Test parking spot creation"""
        try:
            spot_data = {
                "spot_number": "A-999",
                "department": "Computer Science",
                "zone": "A"
            }
            response = self.session.post(f"{BACKEND_URL}/parking-spots", json=spot_data)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("id") and data.get("spot_number") == spot_data["spot_number"]:
                    self.test_data["parking_spot_id"] = data["id"]
                    self.log_result("Create Parking Spot", True, "Parking spot created successfully")
                    return True
                else:
                    self.log_result("Create Parking Spot", False, "Invalid spot data returned", data)
                    return False
            else:
                self.log_result("Create Parking Spot", False, f"HTTP {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Create Parking Spot", False, f"Request error: {str(e)}")
            return False
    
    def test_get_parking_spots(self):
        """Test get parking spots endpoint"""
        try:
            response = self.session.get(f"{BACKEND_URL}/parking-spots")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("Get Parking Spots", True, f"Retrieved {len(data)} parking spots")
                    return True
                else:
                    self.log_result("Get Parking Spots", False, "Response is not a list", data)
                    return False
            else:
                self.log_result("Get Parking Spots", False, f"HTTP {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Get Parking Spots", False, f"Request error: {str(e)}")
            return False
    
    def test_parking_stats(self):
        """Test parking statistics endpoint"""
        try:
            response = self.session.get(f"{BACKEND_URL}/parking-spots/stats")
            
            if response.status_code == 200:
                data = response.json()
                required_fields = ["total_spots", "occupied_spots", "available_spots", "occupancy_rate"]
                if all(field in data for field in required_fields):
                    self.log_result("Parking Stats", True, "Parking statistics retrieved successfully")
                    return True
                else:
                    self.log_result("Parking Stats", False, "Missing required fields", data)
                    return False
            else:
                self.log_result("Parking Stats", False, f"HTTP {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Parking Stats", False, f"Request error: {str(e)}")
            return False
    
    def test_create_event(self):
        """Test event creation"""
        try:
            event_data = {
                "title": "VIP Visit - Education Minister",
                "visitor_type": "VIP",
                "visitor_name": "Hon. Education Minister",
                "department": "Administration",
                "event_date": "2024-01-15",
                "event_time": "10:00 AM",
                "reserved_spots": ["A-001", "A-002"],
                "assigned_security": "SEC001",
                "notes": "High security event"
            }
            response = self.session.post(f"{BACKEND_URL}/events", json=event_data)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("id") and data.get("title") == event_data["title"]:
                    self.test_data["event_id"] = data["id"]
                    self.log_result("Create Event", True, "Event created successfully")
                    return True
                else:
                    self.log_result("Create Event", False, "Invalid event data returned", data)
                    return False
            else:
                self.log_result("Create Event", False, f"HTTP {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Create Event", False, f"Request error: {str(e)}")
            return False
    
    def test_get_events(self):
        """Test get events endpoint"""
        try:
            response = self.session.get(f"{BACKEND_URL}/events")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("Get Events", True, f"Retrieved {len(data)} events")
                    return True
                else:
                    self.log_result("Get Events", False, "Response is not a list", data)
                    return False
            else:
                self.log_result("Get Events", False, f"HTTP {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Get Events", False, f"Request error: {str(e)}")
            return False
    
    def test_update_event(self):
        """Test event update endpoint"""
        if not self.test_data.get("event_id"):
            self.log_result("Update Event", False, "No event ID available from create test")
            return False
            
        try:
            response = self.session.put(f"{BACKEND_URL}/events/{self.test_data['event_id']}?status=in-progress")
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success"):
                    self.log_result("Update Event", True, "Event updated successfully")
                    return True
                else:
                    self.log_result("Update Event", False, "Event update failed", data)
                    return False
            else:
                self.log_result("Update Event", False, f"HTTP {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Update Event", False, f"Request error: {str(e)}")
            return False
    
    def test_create_security_staff(self):
        """Test security staff creation"""
        try:
            staff_data = {
                "name": "Ramesh Singh",
                "employee_id": "SEC999",
                "phone": "+91-9876543210",
                "email": "ramesh.singh@college.edu",
                "shift": "morning",
                "department_assigned": "Main Gate"
            }
            response = self.session.post(f"{BACKEND_URL}/security-staff", json=staff_data)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("id") and data.get("name") == staff_data["name"]:
                    self.test_data["staff_id"] = data["id"]
                    self.log_result("Create Security Staff", True, "Security staff created successfully")
                    return True
                else:
                    self.log_result("Create Security Staff", False, "Invalid staff data returned", data)
                    return False
            else:
                self.log_result("Create Security Staff", False, f"HTTP {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Create Security Staff", False, f"Request error: {str(e)}")
            return False
    
    def test_get_security_staff(self):
        """Test get security staff endpoint"""
        try:
            response = self.session.get(f"{BACKEND_URL}/security-staff")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("Get Security Staff", True, f"Retrieved {len(data)} security staff")
                    return True
                else:
                    self.log_result("Get Security Staff", False, "Response is not a list", data)
                    return False
            else:
                self.log_result("Get Security Staff", False, f"HTTP {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Get Security Staff", False, f"Request error: {str(e)}")
            return False
    
    def test_update_security_staff(self):
        """Test security staff status update"""
        if not self.test_data.get("staff_id"):
            self.log_result("Update Security Staff", False, "No staff ID available from create test")
            return False
            
        try:
            response = self.session.put(f"{BACKEND_URL}/security-staff/{self.test_data['staff_id']}?status=on-duty")
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success"):
                    self.log_result("Update Security Staff", True, "Staff status updated successfully")
                    return True
                else:
                    self.log_result("Update Security Staff", False, "Staff update failed", data)
                    return False
            else:
                self.log_result("Update Security Staff", False, f"HTTP {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Update Security Staff", False, f"Request error: {str(e)}")
            return False
    
    def test_create_duty_schedule(self):
        """Test duty schedule creation"""
        if not self.test_data.get("staff_id"):
            self.log_result("Create Duty Schedule", False, "No staff ID available")
            return False
            
        try:
            schedule_data = {
                "staff_id": self.test_data["staff_id"],
                "staff_name": "Ramesh Singh",
                "date": "2024-01-15",
                "shift": "morning",
                "start_time": "06:00",
                "end_time": "14:00",
                "department": "Main Gate"
            }
            response = self.session.post(f"{BACKEND_URL}/duty-schedules", json=schedule_data)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("id") and data.get("staff_id") == schedule_data["staff_id"]:
                    self.test_data["schedule_id"] = data["id"]
                    self.log_result("Create Duty Schedule", True, "Duty schedule created successfully")
                    return True
                else:
                    self.log_result("Create Duty Schedule", False, "Invalid schedule data returned", data)
                    return False
            else:
                self.log_result("Create Duty Schedule", False, f"HTTP {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Create Duty Schedule", False, f"Request error: {str(e)}")
            return False
    
    def test_get_duty_schedules(self):
        """Test get duty schedules endpoint"""
        try:
            response = self.session.get(f"{BACKEND_URL}/duty-schedules")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("Get Duty Schedules", True, f"Retrieved {len(data)} duty schedules")
                    return True
                else:
                    self.log_result("Get Duty Schedules", False, "Response is not a list", data)
                    return False
            else:
                self.log_result("Get Duty Schedules", False, f"HTTP {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Get Duty Schedules", False, f"Request error: {str(e)}")
            return False
    
    def test_daily_report(self):
        """Test daily report endpoint"""
        try:
            response = self.session.get(f"{BACKEND_URL}/reports/daily")
            
            if response.status_code == 200:
                data = response.json()
                required_fields = ["date", "vehicles_entered", "vehicles_exited", "currently_inside"]
                if all(field in data for field in required_fields):
                    self.log_result("Daily Report", True, "Daily report retrieved successfully")
                    return True
                else:
                    self.log_result("Daily Report", False, "Missing required fields", data)
                    return False
            else:
                self.log_result("Daily Report", False, f"HTTP {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Daily Report", False, f"Request error: {str(e)}")
            return False
    
    def test_department_report(self):
        """Test department-wise report endpoint"""
        try:
            response = self.session.get(f"{BACKEND_URL}/reports/department-wise")
            
            if response.status_code == 200:
                data = response.json()
                if "departments" in data and isinstance(data["departments"], list):
                    self.log_result("Department Report", True, "Department report retrieved successfully")
                    return True
                else:
                    self.log_result("Department Report", False, "Invalid report structure", data)
                    return False
            else:
                self.log_result("Department Report", False, f"HTTP {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Department Report", False, f"Request error: {str(e)}")
            return False
    
    def test_delete_event(self):
        """Test event deletion (cleanup)"""
        if not self.test_data.get("event_id"):
            return True  # Skip if no event to delete
            
        try:
            response = self.session.delete(f"{BACKEND_URL}/events/{self.test_data['event_id']}")
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success"):
                    self.log_result("Delete Event", True, "Event deleted successfully")
                    return True
                else:
                    self.log_result("Delete Event", False, "Event deletion failed", data)
                    return False
            else:
                self.log_result("Delete Event", False, f"HTTP {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Delete Event", False, f"Request error: {str(e)}")
            return False
    
    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting Parking Lot Management System Backend Tests")
        print("=" * 60)
        
        # Test sequence
        tests = [
            self.test_root_endpoint,
            self.test_auth_login,
            self.test_auth_verify_otp,
            self.test_create_vehicle_entry,
            self.test_get_vehicles,
            self.test_vehicle_stats,
            self.test_vehicle_exit,
            self.test_create_parking_spot,
            self.test_get_parking_spots,
            self.test_parking_stats,
            self.test_create_event,
            self.test_get_events,
            self.test_update_event,
            self.test_create_security_staff,
            self.test_get_security_staff,
            self.test_update_security_staff,
            self.test_create_duty_schedule,
            self.test_get_duty_schedules,
            self.test_daily_report,
            self.test_department_report,
            self.test_delete_event,
        ]
        
        passed = 0
        failed = 0
        
        for test in tests:
            try:
                if test():
                    passed += 1
                else:
                    failed += 1
            except Exception as e:
                print(f"❌ FAIL: {test.__name__} - Unexpected error: {str(e)}")
                failed += 1
            
            # Small delay between tests
            time.sleep(0.5)
        
        print("\n" + "=" * 60)
        print(f"🏁 Test Summary: {passed} passed, {failed} failed")
        print("=" * 60)
        
        return passed, failed, self.test_results

def main():
    """Main test execution"""
    tester = PLMSBackendTester()
    passed, failed, results = tester.run_all_tests()
    
    # Save detailed results
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump({
            "summary": {"passed": passed, "failed": failed, "total": passed + failed},
            "results": results,
            "timestamp": datetime.now().isoformat()
        }, f, indent=2)
    
    print(f"\n📊 Detailed results saved to: /app/backend_test_results.json")
    
    return failed == 0  # Return True if all tests passed

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)