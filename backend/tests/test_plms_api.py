"""
PLMS Backend API integration tests.
Covers: auth (login+verify-otp), vehicles (create/list/stats/exit),
parking-spots stats, events (create/update/delete), security-staff,
duty-schedules, reports.
"""
import os
import re
import pytest
import requests

BASE_URL = os.environ.get("EXPO_PUBLIC_BACKEND_URL", "https://sync-mobile-app-1.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"
TEST_EMAIL = "admin@college.edu"


@pytest.fixture(scope="session")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# -------- Health --------
def test_root(session):
    r = session.get(f"{API}/")
    assert r.status_code == 200
    assert "message" in r.json()


# -------- Auth --------
def test_login_returns_demo_otp(session):
    r = session.post(f"{API}/auth/login", json={"email": TEST_EMAIL})
    assert r.status_code == 200
    data = r.json()
    assert data["success"] is True
    m = re.search(r"OTP:\s*(\d{6})", data["message"])
    assert m, f"Demo OTP not embedded in message: {data['message']}"
    pytest.demo_otp = m.group(1)


def test_verify_otp(session):
    otp = getattr(pytest, "demo_otp", None)
    assert otp, "Login test must run first"
    r = session.post(f"{API}/auth/verify-otp", json={"email": TEST_EMAIL, "otp": otp})
    assert r.status_code == 200
    data = r.json()
    assert data["success"] is True
    assert data["token"]
    assert data["user"]["email"] == TEST_EMAIL
    assert "_id" not in data["user"]


def test_verify_wrong_otp(session):
    # new login -> get fresh OTP
    session.post(f"{API}/auth/login", json={"email": TEST_EMAIL})
    r = session.post(f"{API}/auth/verify-otp", json={"email": TEST_EMAIL, "otp": "000000"})
    assert r.status_code == 200
    assert r.json()["success"] is False


# -------- Stats --------
def test_vehicles_stats(session):
    r = session.get(f"{API}/vehicles/stats")
    assert r.status_code == 200
    data = r.json()
    assert "vehicles_inside" in data
    assert "vehicles_exited_today" in data
    assert "department_wise" in data


def test_parking_spots_stats(session):
    r = session.get(f"{API}/parking-spots/stats")
    assert r.status_code == 200
    d = r.json()
    assert d["total_spots"] > 0
    assert "occupied_spots" in d
    assert "available_spots" in d
    assert "occupancy_rate" in d


# -------- Lists --------
def test_list_vehicles_no_mongo_id(session):
    r = session.get(f"{API}/vehicles")
    assert r.status_code == 200
    arr = r.json()
    assert isinstance(arr, list)
    assert len(arr) > 0
    for v in arr[:5]:
        assert "_id" not in v
        assert "id" in v and "license_plate" in v


def test_list_events_no_mongo_id(session):
    r = session.get(f"{API}/events")
    assert r.status_code == 200
    arr = r.json()
    for e in arr:
        assert "_id" not in e


def test_list_security_staff(session):
    r = session.get(f"{API}/security-staff")
    assert r.status_code == 200
    arr = r.json()
    assert isinstance(arr, list)
    for s in arr[:3]:
        assert "_id" not in s
        assert "name" in s and "employee_id" in s


def test_list_duty_schedules(session):
    r = session.get(f"{API}/duty-schedules")
    assert r.status_code == 200
    arr = r.json()
    assert isinstance(arr, list)


def test_reports_daily(session):
    r = session.get(f"{API}/reports/daily")
    assert r.status_code == 200
    d = r.json()
    for k in ["date", "vehicles_entered", "vehicles_exited", "currently_inside"]:
        assert k in d


def test_reports_department(session):
    r = session.get(f"{API}/reports/department-wise")
    assert r.status_code == 200
    d = r.json()
    assert "departments" in d and isinstance(d["departments"], list)


# -------- Vehicles CRUD --------
class TestVehicleCRUD:
    def test_create_and_exit(self, session):
        payload = {
            "license_plate": "TEST_PY_001",
            "vehicle_type": "car",
            "department": "CSE",
            "owner_name": "TEST_User",
            "entry_gate": "Main",
        }
        r = session.post(f"{API}/vehicles", json=payload)
        assert r.status_code == 200, r.text
        v = r.json()
        assert v["license_plate"] == payload["license_plate"]
        assert v["status"] == "inside"
        assert "_id" not in v
        vid = v["id"]

        # Verify in GET
        r2 = session.get(f"{API}/vehicles", params={"status": "inside"})
        assert any(x["id"] == vid for x in r2.json())

        # Exit
        r3 = session.post(f"{API}/vehicles/exit", json={"vehicle_id": vid})
        assert r3.status_code == 200
        assert r3.json()["success"] is True

        # Verify exited
        r4 = session.get(f"{API}/vehicles", params={"status": "exited"})
        got = [x for x in r4.json() if x["id"] == vid]
        assert got and got[0]["status"] == "exited"


# -------- Events CRUD --------
class TestEventCRUD:
    def test_create_update_delete(self, session):
        payload = {
            "title": "TEST_Event",
            "visitor_type": "VIP",
            "visitor_name": "TEST_VIP",
            "department": "CSE",
            "event_date": "2026-01-30",
            "event_time": "10:00",
        }
        r = session.post(f"{API}/events", json=payload)
        assert r.status_code == 200, r.text
        ev = r.json()
        eid = ev["id"]
        assert "_id" not in ev

        r2 = session.put(f"{API}/events/{eid}", params={"status": "completed"})
        assert r2.status_code == 200

        # Verify status update persisted
        r3 = session.get(f"{API}/events")
        got = [x for x in r3.json() if x["id"] == eid]
        assert got and got[0]["status"] == "completed"

        r4 = session.delete(f"{API}/events/{eid}")
        assert r4.status_code == 200

        r5 = session.get(f"{API}/events")
        assert not any(x["id"] == eid for x in r5.json())


# -------- Security Staff CREATE --------
class TestStaffCreate:
    def test_create_staff(self, session):
        payload = {
            "name": "TEST_Staff",
            "employee_id": "TEST_EMP_001",
            "phone": "+910000000000",
            "email": "test_staff@college.edu",
            "shift": "morning",
            "department_assigned": "Main Gate",
        }
        r = session.post(f"{API}/security-staff", json=payload)
        assert r.status_code == 200, r.text
        s = r.json()
        assert s["employee_id"] == payload["employee_id"]
        assert "_id" not in s

        # Cleanup: no delete endpoint available — leave with TEST_ prefix
