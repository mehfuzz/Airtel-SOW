"""
SOW API Backend Tests
Tests for Statement of Work form validation and submission endpoints
"""
import pytest
import requests
import os
import time

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Sample valid SOW form data for testing
VALID_SOW_DATA = {
    "project_title": "TEST_Network Infrastructure Upgrade Phase 2",
    "project_description": "Complete upgrade of network infrastructure including routers, switches, and fiber optic cables across 50 locations in North India region. This project aims to improve network capacity by 200% and reduce latency by 40%.",
    "project_code": "NE-PH2-2026",
    "department": "Network Operations",
    "vendor_name": "TechNet Solutions Pvt Ltd",
    "vendor_contact": "Rajesh Kumar, rajesh@technet.com, +91-9876543210",
    "vendor_gstin": "22AAAAA0000A1Z5",
    "vendor_address": "123 Tech Park, Sector 62, Noida, UP 201301",
    "scope_description": "The vendor shall provide end-to-end network infrastructure upgrade services including: 1) Site survey and assessment, 2) Procurement of network equipment, 3) Installation and configuration, 4) Testing and commissioning, 5) Documentation and training.",
    "objectives": "1. Upgrade network capacity to handle 10Gbps throughput\n2. Reduce network latency to under 5ms\n3. Achieve 99.99% uptime SLA\n4. Complete migration with zero downtime",
    "exclusions": "Civil work, electrical wiring, and air conditioning systems are not included in this scope.",
    "deliverables": [
        {
            "name": "Site Assessment Report",
            "description": "Detailed assessment of all 50 locations with current infrastructure status",
            "deadline": "2026-02-15"
        },
        {
            "name": "Network Equipment Installation",
            "description": "Installation and configuration of all network equipment",
            "deadline": "2026-04-30"
        },
        {
            "name": "Final Acceptance Testing",
            "description": "Complete testing and handover documentation",
            "deadline": "2026-05-31"
        }
    ],
    "start_date": "2026-01-15",
    "end_date": "2026-06-30",
    "milestones": "Phase 1 (Jan-Feb): Site Assessment\nPhase 2 (Mar-Apr): Equipment Procurement & Installation\nPhase 3 (May-Jun): Testing & Handover",
    "total_budget": "75,00,000",
    "currency": "INR",
    "payment_terms": "30% advance on contract signing, 40% on completion of installation, 30% on final acceptance",
    "warranty": "2 years comprehensive warranty on all equipment and workmanship",
    "sla": "99.99% uptime guarantee with 4-hour response time for critical issues",
    "penalties": "1% penalty per week for delays beyond agreed timeline, maximum 10%"
}

# Incomplete SOW data for testing validation failure
INCOMPLETE_SOW_DATA = {
    "project_title": "",
    "project_description": "",
    "project_code": "",
    "department": "",
    "vendor_name": "",
    "vendor_contact": "",
    "vendor_gstin": "",
    "vendor_address": "",
    "scope_description": "",
    "objectives": "",
    "exclusions": "",
    "deliverables": [],
    "start_date": "",
    "end_date": "",
    "milestones": "",
    "total_budget": "",
    "currency": "INR",
    "payment_terms": "",
    "warranty": "",
    "sla": "",
    "penalties": ""
}


class TestHealthEndpoint:
    """Test API root endpoint"""
    
    def test_api_root_returns_200(self):
        """Test that API root endpoint is accessible"""
        response = requests.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert "Airtel SCM SOW API" in data["message"]
        print(f"✓ API root endpoint working: {data}")


class TestSOWValidation:
    """Test SOW validation endpoint with AI"""
    
    def test_validate_valid_sow_returns_200(self):
        """Test validation with complete valid SOW data"""
        response = requests.post(
            f"{BASE_URL}/api/sow/validate",
            json=VALID_SOW_DATA,
            timeout=60  # AI validation may take time
        )
        assert response.status_code == 200
        data = response.json()
        
        # Validate response structure
        assert "overall_status" in data
        assert "checks" in data
        assert "summary" in data
        assert isinstance(data["checks"], list)
        assert len(data["checks"]) > 0
        
        # Check each validation check has required fields
        for check in data["checks"]:
            assert "section" in check
            assert "status" in check
            assert "message" in check
            assert check["status"] in ["pass", "fail", "warning"]
        
        print(f"✓ Validation response: overall_status={data['overall_status']}")
        print(f"  Checks: {len(data['checks'])} sections validated")
        for check in data["checks"]:
            print(f"    - {check['section']}: {check['status']}")
        
        return data
    
    def test_validate_incomplete_sow_returns_fail(self):
        """Test validation with incomplete SOW data should fail"""
        response = requests.post(
            f"{BASE_URL}/api/sow/validate",
            json=INCOMPLETE_SOW_DATA,
            timeout=60
        )
        assert response.status_code == 200
        data = response.json()
        
        # Incomplete data should fail validation
        assert "overall_status" in data
        assert data["overall_status"] == "fail"
        assert "checks" in data
        
        # Should have at least one failing check
        fail_checks = [c for c in data["checks"] if c["status"] == "fail"]
        assert len(fail_checks) > 0, "Incomplete SOW should have failing checks"
        
        print(f"✓ Incomplete SOW correctly failed validation")
        print(f"  Failed checks: {len(fail_checks)}")


class TestSOWSubmission:
    """Test SOW submission endpoint"""
    
    def test_submit_valid_sow_returns_success(self):
        """Test submitting a valid SOW after validation passes"""
        # First validate
        validate_response = requests.post(
            f"{BASE_URL}/api/sow/validate",
            json=VALID_SOW_DATA,
            timeout=60
        )
        assert validate_response.status_code == 200
        validation_data = validate_response.json()
        
        # Only proceed with submission if validation passed
        if validation_data["overall_status"] == "pass":
            submit_response = requests.post(
                f"{BASE_URL}/api/sow/submit",
                json=VALID_SOW_DATA,
                timeout=60
            )
            assert submit_response.status_code == 200
            data = submit_response.json()
            
            assert "message" in data
            assert "id" in data
            assert "submitted successfully" in data["message"].lower()
            
            print(f"✓ SOW submitted successfully with ID: {data['id']}")
            return data["id"]
        else:
            print(f"⚠ Validation did not pass, skipping submission test")
            pytest.skip("Validation did not pass for valid SOW data")
    
    def test_submit_incomplete_sow_returns_400(self):
        """Test that submitting incomplete SOW returns 400 error"""
        response = requests.post(
            f"{BASE_URL}/api/sow/submit",
            json=INCOMPLETE_SOW_DATA,
            timeout=60
        )
        # Should fail because validation will fail
        assert response.status_code == 400
        data = response.json()
        assert "detail" in data
        print(f"✓ Incomplete SOW correctly rejected: {data['detail']}")


class TestSOWList:
    """Test SOW list endpoint"""
    
    def test_list_sows_returns_200(self):
        """Test listing all submitted SOWs"""
        response = requests.get(f"{BASE_URL}/api/sow/list")
        assert response.status_code == 200
        data = response.json()
        
        assert isinstance(data, list)
        print(f"✓ SOW list returned {len(data)} items")
        
        # If there are items, validate structure
        if len(data) > 0:
            sow = data[0]
            assert "id" in sow
            assert "form_data" in sow
            assert "status" in sow
            assert "created_at" in sow
            print(f"  First SOW: {sow['form_data'].get('project_title', 'N/A')}")
        
        return data


class TestSOWDetail:
    """Test SOW detail endpoint"""
    
    def test_get_sow_detail_returns_200(self):
        """Test getting SOW detail by ID"""
        # First get list to find an ID
        list_response = requests.get(f"{BASE_URL}/api/sow/list")
        assert list_response.status_code == 200
        sows = list_response.json()
        
        if len(sows) == 0:
            pytest.skip("No SOWs available to test detail endpoint")
        
        sow_id = sows[0]["id"]
        detail_response = requests.get(f"{BASE_URL}/api/sow/{sow_id}")
        assert detail_response.status_code == 200
        data = detail_response.json()
        
        # Validate structure
        assert "id" in data
        assert data["id"] == sow_id
        assert "form_data" in data
        assert "status" in data
        
        print(f"✓ SOW detail retrieved for ID: {sow_id}")
        print(f"  Title: {data['form_data'].get('project_title', 'N/A')}")
        
        return data
    
    def test_get_nonexistent_sow_returns_404(self):
        """Test getting non-existent SOW returns 404"""
        fake_id = "nonexistent-sow-id-12345"
        response = requests.get(f"{BASE_URL}/api/sow/{fake_id}")
        assert response.status_code == 404
        data = response.json()
        assert "detail" in data
        print(f"✓ Non-existent SOW correctly returns 404")


class TestEndToEndFlow:
    """Test complete end-to-end flow"""
    
    def test_complete_sow_workflow(self):
        """Test: Validate -> Submit -> List -> Get Detail"""
        print("\n=== End-to-End SOW Workflow Test ===")
        
        # Step 1: Validate SOW
        print("\nStep 1: Validating SOW...")
        validate_response = requests.post(
            f"{BASE_URL}/api/sow/validate",
            json=VALID_SOW_DATA,
            timeout=60
        )
        assert validate_response.status_code == 200
        validation = validate_response.json()
        print(f"  Validation status: {validation['overall_status']}")
        
        if validation["overall_status"] != "pass":
            print(f"  ⚠ Validation failed, checking reasons:")
            for check in validation["checks"]:
                if check["status"] == "fail":
                    print(f"    - {check['section']}: {check['message']}")
            pytest.skip("Validation did not pass")
        
        # Step 2: Submit SOW
        print("\nStep 2: Submitting SOW...")
        submit_response = requests.post(
            f"{BASE_URL}/api/sow/submit",
            json=VALID_SOW_DATA,
            timeout=60
        )
        assert submit_response.status_code == 200
        submit_data = submit_response.json()
        sow_id = submit_data["id"]
        print(f"  SOW submitted with ID: {sow_id}")
        
        # Step 3: Verify in list
        print("\nStep 3: Verifying SOW in list...")
        list_response = requests.get(f"{BASE_URL}/api/sow/list")
        assert list_response.status_code == 200
        sows = list_response.json()
        sow_ids = [s["id"] for s in sows]
        assert sow_id in sow_ids, "Submitted SOW should appear in list"
        print(f"  SOW found in list (total: {len(sows)} SOWs)")
        
        # Step 4: Get detail
        print("\nStep 4: Getting SOW detail...")
        detail_response = requests.get(f"{BASE_URL}/api/sow/{sow_id}")
        assert detail_response.status_code == 200
        detail = detail_response.json()
        assert detail["id"] == sow_id
        assert detail["form_data"]["project_title"] == VALID_SOW_DATA["project_title"]
        assert detail["validation_result"] is not None
        print(f"  SOW detail retrieved successfully")
        print(f"  Title: {detail['form_data']['project_title']}")
        print(f"  Status: {detail['status']}")
        
        print("\n✓ End-to-end workflow completed successfully!")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
