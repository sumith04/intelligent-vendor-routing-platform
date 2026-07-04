# Intelligent Vendor Routing Platform

 **Intelligent Vendor Routing Platform** built using **Node.js, Express.js, MongoDB, and Swagger** that dynamically routes client verification requests (PAN, OCR, Aadhaar, Face Match, etc.) across multiple vendors based on configurable routing strategies, vendor health, latency, priority, and traffic distribution.

The platform also includes an **Agentic AI module** capable of generating routing configurations from natural language, explaining routing decisions, and recommending optimal routing strategies based on vendor metrics.

---

# Features

## Vendor Management
- Register new vendors
- Retrieve vendor list
- Get vendor details
- Update vendor configurations
- Delete vendors
- Enable/Disable vendors dynamically

## Intelligent Routing Engine
- Priority Routing
- Round Robin Routing
- Weighted Routing
- Lowest Latency Routing
- Health Based Routing
- Automatic Failover & Retry Mechanism

## Vendor Monitoring
- Vendor Performance Metrics
- Health Score Calculation
- Availability Tracking
- Success & Failure Statistics
- Latency Monitoring
- Routing Audit Logs

## Agentic AI Features
- Generate routing configuration from plain English
- Explain routing decisions
- Recommend optimal routing strategies

## Documentation
- Swagger/OpenAPI Documentation
- Sample API Requests & Responses
- Clean Architecture
- Docker Support

---

# Project Architecture

```
                        Client Application
                               │
                               ▼
                        Express API Layer
                               │
                  ┌────────────┴────────────┐
                  ▼                         ▼
           Vendor Controller         Routing Controller
                  │                         │
                  ▼                         ▼
             Validation (Joi)        Routing Service
                                            │
                            ┌───────────────┴───────────────┐
                            ▼                               ▼
                  Routing Strategies                 AI Services
                            │
                            ▼
                    Selected Vendor
                            │
                            ▼
                     Mock Vendor APIs
                            │
                            ▼
              Metrics Updated + Routing Logs Stored
```

---

# Folder Structure

```
SIGNZY_ASSIGN/
│
├── Dockerfile
├── docker-compose.yml
├── package.json
├── README.md
├── .env.example
│
└── src/
    ├── ai/
    ├── config/
    ├── constants/
    ├── controllers/
    ├── docs/
    ├── logs/
    ├── middleware/
    ├── mockVendors/
    ├── models/
    ├── routes/
    ├── services/
    ├── strategies/
    ├── utils/
    └── validators/
```

---

# Technology Stack

| Component | Technology |
|------------|------------|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB |
| Documentation | Swagger UI |

---

# Environment Variables

Create a `.env` file.

| Variable | Description |
|----------|-------------|
| PORT | Server Port |
| NODE_ENV | development/production |
| MONGO_URI | MongoDB Connection String |
| JWT_SECRET | JWT Secret |
| LOG_LEVEL | Logging Level |

---

# Installation

## Install Dependencies

```bash
npm install
```

## Run Development Server

```bash
npm run dev
```

## Run Production Server

```bash
npm start
```

## Run Using Docker

```bash
docker-compose up --build
```

---

# API Documentation

Swagger UI

```
http://localhost:5000/api-docs
```

---

# API Endpoints

## Vendor APIs

| Method | Endpoint | Description |
|---------|----------|-------------|
| POST | /api/v1/vendors | Register Vendor |
| GET | /api/v1/vendors | List Vendors |
| GET | /api/v1/vendors/{id} | Vendor Details |
| PUT | /api/v1/vendors/{id} | Update Vendor |
| DELETE | /api/v1/vendors/{id} | Delete Vendor |
| PATCH | /api/v1/vendors/{id}/enable | Enable Vendor |
| PATCH | /api/v1/vendors/{id}/disable | Disable Vendor |

---

## Routing APIs

| Method | Endpoint |
|---------|----------|
| POST | /api/v1/route |
| GET | /api/v1/vendor-metrics |
| GET | /api/v1/routing-logs |

---

## AI APIs

| Method | Endpoint |
|---------|----------|
| POST | /api/v1/ai/generate-config |
| POST | /api/v1/ai/explain-routing |
| POST | /api/v1/ai/recommend-strategy |

---

## Health API

| Method | Endpoint |
|---------|----------|
| GET | /api/v1/health |

---

# Routing Strategies

## Priority

Routes requests to the highest priority healthy vendor.

---

## Round Robin

Distributes requests equally among available vendors.

---

## Weighted

Routes traffic according to configured vendor weights.

---

## Lowest Latency

Selects the vendor having the lowest average response latency.

---

## Health Based

Routes only to vendors whose health status is healthy.

---

## Failover

Automatically retries another vendor if the selected vendor fails.

---

# Vendor Metrics

The platform continuously tracks:

- Average Latency
- Minimum Latency
- Maximum Latency
- Success Count
- Failure Count
- Total Requests
- Availability
- Health Score
- Health Status
- Last Used Timestamp

Metrics are exposed through

```
GET /api/v1/vendor-metrics
```

---

# Routing Logs

Every routing request is stored with

- Timestamp
- Capability
- Selected Vendor
- Routing Strategy
- Routing Reason
- Latency
- Retry Count
- Final Status

Logs are available at

```
GET /api/v1/routing-logs
```

---

# Agentic AI Module

The platform provides three AI-assisted capabilities.

## Generate Routing Configuration

Converts natural language instructions into routing configuration JSON.

Example:

```
Use Vendor A for 70% traffic and Vendor B for 30%.
```

---

## Explain Routing Decision

Explains why a vendor was selected for a transaction.

---

## Recommend Routing Strategy

Analyzes vendor metrics and recommends the most suitable routing strategy.

---

# Sample API Requests & Responses

## Register Vendor

### Request

```http
POST /api/v1/vendors
```

```json
{
  "name":"VendorA",
  "displayName":"Vendor A",
  "capabilities":["PAN_VERIFICATION"]
}
```

### Response

```json
{
  "success":true,
  "message":"Vendor registered successfully."
}
```

---

## Route Verification

### Request

```http
POST /api/v1/route
```

```json
{
  "capability":"PAN_VERIFICATION",
  "payload":{
      "panNumber":"ABCDE1234F",
      "name":"John Doe"
  },
  "routingConfiguration":{
      "activeStrategy":"LOWEST_LATENCY"
  }
}
```

### Response

```json
{
  "success":true,
  "data":{
      "vendorUsed":"VendorA",
      "routingStrategy":"LOWEST_LATENCY"
  }
}
```

---

## Vendor Metrics

```http
GET /api/v1/vendor-metrics
```

Returns vendor latency, availability, health score, request counts, and overall summary.

---

## Routing Logs

```http
GET /api/v1/routing-logs?page=1&limit=10
```

Returns routing history with pagination support.

---

# Mock Vendors

The project contains multiple mock vendors used for testing routing algorithms.

| Vendor | Characteristics |
|---------|----------------|
| VendorA | Fastest Response |
| VendorB | Stable Response |
| VendorC | Low Cost Vendor |
| Signzy PAN OCR | OCR + PAN Verification |

---

# Design Decisions

- Clean layered architecture (Controllers → Services → Models)
- Strategy Pattern for routing algorithms
- Centralized error handling
- Joi-based request validation
- Swagger documentation
- Winston logging
- MongoDB persistence
- Dynamic routing configuration
- AI-assisted configuration generation

---

# Future Improvements

- Redis-based caching
- Kafka event streaming
- Prometheus & Grafana monitoring
- Kubernetes deployment
- Real-time analytics dashboard
- Multi-region routing

---


