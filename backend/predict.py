# -*- coding: utf-8 -*-
from flask import Flask, request, jsonify
import pickle
import numpy as np
from sklearn.preprocessing import StandardScaler
from sklearn.preprocessing import LabelEncoder
import logging
from flask_cors import CORS
from datetime import datetime, timedelta
import random
from pathlib import Path
import os


# Initialize Flask app
app = Flask(__name__)

CORS(app, origins=["http://localhost:5173", "http://localhost:5175"])


# Configure logging
logging.basicConfig(
    filename='predict.log',  # Log file name
    level=logging.INFO,      # Log level (e.g., DEBUG, INFO, WARNING, ERROR, CRITICAL)
    format='%(asctime)s - %(levelname)s - %(message)s'
)

# Load the model and scaler
_MODEL_PATH = Path(__file__).with_name('model.pkl')
if _MODEL_PATH.exists():
    with _MODEL_PATH.open('rb') as model_file:
        model = pickle.load(model_file)
else:
    model = None
    logging.warning("model.pkl not found; prediction endpoint will return 503 until the model is trained.")

# Initialize preprocessors
scaler = StandardScaler()  # This should be fitted with your training data
label_encoder = LabelEncoder()  # This should also be fitted with your training data

# Example of preprocessing function
def preprocess_input(data):
    # Extract the features from the input data
    packet_length = data.get('packet_length', 0)
    duration = data.get('duration', 0)
    source_port = data.get('source_port', 0)
    destination_port = data.get('destination_port', 0)
    bytes_sent = data.get('bytes_sent', 0)
    bytes_received = data.get('bytes_received', 0)
    flow_packets = data.get('flow_packets', 0)
    total_fwd_packets = data.get('total_fwd_packets', 0)
    total_bwd_packets = data.get('total_bwd_packets', 0)
    sub_flow_fwd_bytes = data.get('sub_flow_fwd_bytes', 0)
    sub_flow_bwd_bytes = data.get('sub_flow_bwd_bytes', 0)
    attack_type = data.get('attack_type', 'Normal')  # Default to Normal if not provided

# Preprocess the features (assuming they need scaling or encoding)
    features = [
        packet_length,
        duration,
        source_port,
        destination_port,
        bytes_sent,
        bytes_received,
        flow_packets,
        total_fwd_packets,
        total_bwd_packets,
        sub_flow_fwd_bytes,
        sub_flow_bwd_bytes
    ]

# Scale the numerical features
    scaled_features = scaler.fit_transform([features])

    # Encode the categorical 'attack_type'
    attack_type_encoded = label_encoder.fit_transform([attack_type])

    # Combine features and the encoded attack_type
    final_input = np.hstack([scaled_features, attack_type_encoded.reshape(1, -1)])

    return final_input


def _iso_minutes_ago(mins: int) -> str:
    return (datetime.utcnow() - timedelta(minutes=mins)).isoformat() + 'Z'


def _random_minutes(min_range: int, max_range: int) -> int:
    return random.randint(min_range, max_range)


def _generate_findings(limit: int = 6):
    templates = [
        {
            "title": "Outdated OpenSSL library",
            "asset": "api-gateway-01",
            "severity": "High",
            "owner": "Security Ops",
        },
        {
            "title": "Weak password policy",
            "asset": "corp-ad-02",
            "severity": "Medium",
            "owner": "IAM Team",
        },
        {
            "title": "Unencrypted storage bucket",
            "asset": "ml-registry",
            "severity": "Critical",
            "owner": "Cloud Sec",
        },
        {
            "title": "Default credentials detected",
            "asset": "edge-router-eu",
            "severity": "High",
            "owner": "Network Team",
        },
        {
            "title": "Exposed management interface",
            "asset": "db-cluster-east",
            "severity": "High",
            "owner": "Platform",
        },
        {
            "title": "Unsigned lambda package",
            "asset": "payment-functions",
            "severity": "Medium",
            "owner": "DevSecOps",
        },
        {
            "title": "Suspicious egress traffic",
            "asset": "proxy-appliance",
            "severity": "Critical",
            "owner": "SOC",
        },
    ]

    statuses = ["Open", "In review", "Mitigated", "Open", "Open"]
    findings = []

    for idx in range(limit):
        base = templates[idx % len(templates)]
        minutes_ago = _random_minutes(5, 20 * (idx + 1))
        finding = {
            "id": f"FND-{8400 + idx}",
            "title": base["title"],
            "asset": base["asset"],
            "severity": base["severity"],
            "status": random.choice(statuses),
            "detectedAt": _iso_minutes_ago(minutes_ago),
            "owner": base["owner"],
            "cvss": round(random.uniform(5.0, 9.7), 1),
        }
        findings.append(finding)

    severity_totals = {"Critical": 0, "High": 0, "Medium": 0, "Low": 0}
    status_totals = {}
    for finding in findings:
        severity_totals[finding["severity"]] = severity_totals.get(finding["severity"], 0) + 1
        status_totals[finding["status"]] = status_totals.get(finding["status"], 0) + 1

    summary = {
        "total": len(findings),
        "severityTotals": severity_totals,
        "statusTotals": status_totals,
    }

    return findings, summary


def _generate_incidents(limit: int = 4):
    titles = [
        "Ransomware behavior detected",
        "Suspicious privilege escalation",
        "Data exfiltration via TOR",
        "Abnormal service account usage",
        "Credential stuffing spike",
    ]
    phases = ["Detection", "Analysis", "Containment", "Eradication", "Recovery"]
    owners = ["Blue Team", "Threat Intel", "IR Squad", "Automation"]
    priorities = ["Critical", "High", "Medium"]

    incidents = []
    for idx in range(limit):
        minutes_ago = _random_minutes(2, 120 + idx * 30)
        incident = {
            "id": f"INC-{2300 + idx}",
            "title": titles[idx % len(titles)],
            "phase": phases[idx % len(phases)],
            "owner": owners[idx % len(owners)],
            "priority": priorities[min(idx, len(priorities) - 1)],
            "impact": random.choice([
                "Finance network",
                "Identity provider",
                "Customer portal",
                "Production cluster",
            ]),
            "updatedAt": _iso_minutes_ago(minutes_ago),
        }
        incidents.append(incident)

    base_timeline = [
        (
            5,
            "IOC sweep completed",
            "Automations",
            "No further hosts beaconing to known C2 endpoints",
        ),
        (
            18,
            "Containment approved",
            "Ops lead",
            "Segmented affected VLAN and revoked elevated tokens",
        ),
        (
            47,
            "Alert escalated",
            "SIEM",
            "Multiple ransomware signatures observed on endpoints",
        ),
    ]

    timeline = [
        {
            "timestamp": _iso_minutes_ago(offset),
            "action": action,
            "actor": actor,
            "details": details,
        }
        for offset, action, actor, details in base_timeline
    ]

    return incidents, timeline


def _generate_compliance():
    frameworks = [
        {
            "id": "CIS",
            "name": "CIS Benchmarks",
            "coverage": round(random.uniform(0.68, 0.82), 2),
            "passingControls": random.randint(170, 200),
            "totalControls": 250,
            "owner": "Platform Security",
            "nextScan": _iso_minutes_ago(-random.randint(60, 180)),
        },
        {
            "id": "SOC2",
            "name": "SOC 2",
            "coverage": round(random.uniform(0.55, 0.7), 2),
            "passingControls": random.randint(105, 140),
            "totalControls": 200,
            "owner": "GRC Team",
            "nextScan": _iso_minutes_ago(-random.randint(180, 360)),
        },
        {
            "id": "ISO27001",
            "name": "ISO 27001",
            "coverage": round(random.uniform(0.78, 0.88), 2),
            "passingControls": random.randint(260, 300),
            "totalControls": 350,
            "owner": "Compliance Guild",
            "nextScan": _iso_minutes_ago(-random.randint(30, 120)),
        },
    ]

    reports = [
        {
            "title": "Quarterly attestation",
            "status": "Delivered",
            "owner": "GRC Team",
            "deliveredAt": _iso_minutes_ago(24 * 60 * 10),
        },
        {
            "title": "Vendor risk assessment",
            "status": "Draft",
            "owner": "Vendor Mgmt",
            "deliveredAt": _iso_minutes_ago(24 * 60 * 7),
        },
        {
            "title": "Audit readiness package",
            "status": "In progress",
            "owner": "Compliance Guild",
            "deliveredAt": _iso_minutes_ago(-24 * 60 * 3),
        },
    ]

    avg_coverage = round(
        sum(framework["coverage"] for framework in frameworks) / len(frameworks), 2
    )
    summary = {
        "frameworks": len(frameworks),
        "averageCoverage": avg_coverage,
        "reports": len(reports),
    }

    return frameworks, reports, summary


def _generate_vault():
    secrets = [
        {
            "id": "svc-edge-stream",
            "description": "Edge telemetry pipeline token",
            "rotationWindow": "12 days",
            "lastRotated": _iso_minutes_ago(24 * 60 * 6),
            "owner": "Platform",
            "status": "Healthy",
        },
        {
            "id": "ml-model-store",
            "description": "Model registry connection string",
            "rotationWindow": "5 days",
            "lastRotated": _iso_minutes_ago(24 * 60 * 3),
            "owner": "Data Science",
            "status": random.choice(["Expiring", "Healthy"]),
        },
        {
            "id": "siem-api-key",
            "description": "SIEM ingestion API key",
            "rotationWindow": "2 days",
            "lastRotated": _iso_minutes_ago(24 * 60 * 1),
            "owner": "Security Ops",
            "status": "Healthy",
        },
    ]

    activity = [
        {
            "timestamp": _iso_minutes_ago(15),
            "actor": "automation@vault",
            "event": "Rotated secret ml-model-store",
        },
        {
            "timestamp": _iso_minutes_ago(42),
            "actor": "alex.clarke",
            "event": "Retrieved temporary credential for incident bridge",
        },
        {
            "timestamp": _iso_minutes_ago(95),
            "actor": "system",
            "event": "Policy update added IP allow list to siem-api-key",
        },
    ]

    summary = {
        "total": len(secrets),
        "expiring": sum(1 for secret in secrets if secret["status"] == "Expiring"),
        "healthy": sum(1 for secret in secrets if secret["status"] == "Healthy"),
    }

    return secrets, activity, summary


def _generate_integrations():
    integrations = [
        {
            "name": "CrowdStrike Falcon",
            "type": "Endpoint detection",
            "status": "Connected",
            "eventsPerHour": random.randint(1600, 2400),
            "lastSync": _iso_minutes_ago(3),
        },
        {
            "name": "Okta",
            "type": "Identity provider",
            "status": random.choice(["Connected", "Warning"]),
            "eventsPerHour": random.randint(500, 900),
            "lastSync": _iso_minutes_ago(12),
        },
        {
            "name": "AWS CloudTrail",
            "type": "Cloud audit logs",
            "status": "Connected",
            "eventsPerHour": random.randint(800, 1200),
            "lastSync": _iso_minutes_ago(5),
        },
        {
            "name": "Slack",
            "type": "Collaboration",
            "status": "Connected",
            "eventsPerHour": random.randint(45, 120),
            "lastSync": _iso_minutes_ago(1),
        },
    ]

    marketplace = [
        {
            "name": "ServiceNow",
            "description": "Sync incidents bi-directionally with ITSM workflows",
        },
        {
            "name": "Jira",
            "description": "Create follow-up tasks for engineering remediation squads",
        },
        {
            "name": "PagerDuty",
            "description": "Trigger on-call rotations for confirmed high severity alerts",
        },
    ]

    summary = {
        "connected": sum(1 for item in integrations if item["status"] == "Connected"),
        "warning": sum(1 for item in integrations if item["status"] == "Warning"),
        "total": len(integrations),
    }

    return integrations, marketplace, summary

@app.route('/predict', methods=['POST'])
def predict():
    logging.info("Received a prediction request:")
    print(f"Received a prediction request:")
    try:
        # Parse input JSON
        data = request.get_json()
        logging.info(f"Request data: {data}")
        print(f"Request data : {data} ")

        # Preprocess the data
        processed_data = preprocess_input(data)

        if model is None:
            logging.warning("Prediction requested but model is not loaded.")
            return jsonify({'error': 'Model not available. Train the model to enable predictions.'}), 503

        # Make a prediction
        prediction = model.predict(processed_data)
        probability = model.predict_proba(processed_data)[0, 1]
        logging.info(f"Prediction result: {prediction[0]}, Probability : {probability}")
        print(f"Prediction result: {prediction[0]}, Probability : {probability}")

        # Respond with prediction
        return jsonify({
            'prediction': int(prediction[0]),
            'probability': float(probability)
        })
    except Exception as e:
        return jsonify({'error': str(e)})


@app.route('/api/findings', methods=['GET'])
def api_findings():
    limit = request.args.get('limit', default=6, type=int)
    findings, summary = _generate_findings(limit)
    payload = {
        'findings': findings,
        'summary': summary,
        'generatedAt': datetime.utcnow().isoformat() + 'Z',
    }
    return jsonify(payload)


@app.route('/api/incidents', methods=['GET'])
def api_incidents():
    limit = request.args.get('limit', default=4, type=int)
    incidents, timeline = _generate_incidents(limit)
    payload = {
        'incidents': incidents,
        'timeline': timeline,
        'generatedAt': datetime.utcnow().isoformat() + 'Z',
    }
    return jsonify(payload)


@app.route('/api/compliance', methods=['GET'])
def api_compliance():
    frameworks, reports, summary = _generate_compliance()
    payload = {
        'frameworks': frameworks,
        'reports': reports,
        'summary': summary,
        'generatedAt': datetime.utcnow().isoformat() + 'Z',
    }
    return jsonify(payload)


@app.route('/api/vault', methods=['GET'])
def api_vault():
    secrets, activity, summary = _generate_vault()
    payload = {
        'secrets': secrets,
        'activity': activity,
        'summary': summary,
        'generatedAt': datetime.utcnow().isoformat() + 'Z',
    }
    return jsonify(payload)


@app.route('/api/integrations', methods=['GET'])
def api_integrations():
    integrations, marketplace, summary = _generate_integrations()
    payload = {
        'integrations': integrations,
        'marketplace': marketplace,
        'summary': summary,
        'generatedAt': datetime.utcnow().isoformat() + 'Z',
    }
    return jsonify(payload)

if __name__ == '__main__':
    port = int(os.environ.get("PORT", os.environ.get("BACKEND_PORT", 5002)))
    debug_flag = os.environ.get("FLASK_DEBUG", "1")
    debug_enabled = debug_flag not in {"0", "false", "False"}
    app.run(host='0.0.0.0', port=port, debug=debug_enabled, use_reloader=debug_enabled)