#!/usr/bin/env python3
"""
Quick test for OTP verification fix
"""

import requests
import json

BACKEND_URL = "https://helm-hrops-8.preview.emergentagent.com/api"

def test_auth_flow():
    """Test complete authentication flow"""
    session = requests.Session()
    
    print("🔐 Testing Authentication Flow...")
    
    # Step 1: Login
    print("1. Testing login...")
    login_data = {"email": "security.admin@college.edu"}
    response = session.post(f"{BACKEND_URL}/auth/login", json=login_data)
    
    if response.status_code != 200:
        print(f"❌ Login failed: HTTP {response.status_code}")
        return False
    
    data = response.json()
    if not data.get("success"):
        print(f"❌ Login failed: {data.get('message')}")
        return False
    
    # Extract OTP
    message = data.get("message", "")
    if "use OTP:" not in message:
        print(f"❌ OTP not found in response: {message}")
        return False
    
    otp = message.split("use OTP: ")[1].strip()
    print(f"✅ Login successful, OTP: {otp}")
    
    # Step 2: Verify OTP
    print("2. Testing OTP verification...")
    verify_data = {"email": login_data["email"], "otp": otp}
    response = session.post(f"{BACKEND_URL}/auth/verify-otp", json=verify_data)
    
    if response.status_code != 200:
        print(f"❌ OTP verification failed: HTTP {response.status_code}")
        print(f"Response: {response.text}")
        return False
    
    data = response.json()
    if not data.get("success"):
        print(f"❌ OTP verification failed: {data.get('message')}")
        return False
    
    if not data.get("token") or not data.get("user"):
        print(f"❌ Missing token or user data: {data}")
        return False
    
    print(f"✅ OTP verification successful!")
    print(f"   User: {data['user']['name']} ({data['user']['email']})")
    print(f"   Token: {data['token'][:20]}...")
    
    return True

if __name__ == "__main__":
    success = test_auth_flow()
    if success:
        print("\n🎉 Authentication flow working correctly!")
    else:
        print("\n💥 Authentication flow has issues!")
    exit(0 if success else 1)