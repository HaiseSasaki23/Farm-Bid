<p align="center">
  <img src="assets/other-images/farmbid-banner.png" alt="FarmBid - From Farm to Market" width="100%"/>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/FRONTEND-REACT-6B9E35?style=for-the-badge&logo=react&logoColor=white" alt="React"/>
  <img src="https://img.shields.io/badge/BACKEND-ASP.NET%20CORE-315C3B?style=for-the-badge&logo=dotnet&logoColor=white" alt="ASP.NET Core"/>
  <img src="https://img.shields.io/badge/DATABASE-SUPABASE-79A936?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase"/>
</p>

---

## 🌱 About FarmBid

**FarmBid** is a web-based agricultural marketplace and bidding platform designed to connect farmers directly with potential buyers.

The platform allows farmers to publish their available harvests, provide crop details, set starting prices, and receive bids from interested buyers. Buyers can explore agricultural products, compare available listings, and submit competitive bids.

Farmbid aims to make agricultural trading more accessible, transparent, and efficient through a centralized digital marketplace.

---

## 🎯 Farmbid Objectives

FarmBid aims to achieve the following objectives:

- **Connect Farmers and Buyers** – Provide a digital platform where farmers can directly reach potential buyers.
- **Simplify Agricultural Trading** – Make crop listings and bidding more accessible and convenient.
- **Promote Transparent Bidding** – Allow buyers to submit competitive bids and farmers to review offers.
- **Improve Market Accessibility** – Help farmers showcase their available harvests to a wider market.
- **Support Data-Driven Decisions** – Provide AI-powered insights and market information to support agricultural trading decisions.

---

## ✨ Key Features

| Module | Features and Description |
|:---|:---|
|👤 **User Management** | User registration and login, role-based access for farmers and buyers, and profile management. |
|🌾 **Agricultural Marketplace** | Browse agricultural products, view crop details, quantities, quality, and prices, and explore available harvest listings. |
|📝 **Harvest Listing Management** | Create, update, and delete harvest listings; specify crop category, crop name, quantity, harvest date, location, starting price, and listing images. |
|💰 **Bidding System** | Buyers can submit bids on available listings, while farmers can review and compare received offers. |
|🤖 **AI-Powered Insights** | AI-assisted market insights, crop performance analysis, market price trends, and reports. |
|📊 **Transaction Management** | View transaction records and track accepted bids and transaction details. |

---

## 🛠️ Technology Stack

| Category | Technology | Purpose |
|:---|:---|:---|
| **Frontend** | React | User interface development |
| **Frontend** | TypeScript | Type-safe frontend development |
| **Frontend** | Vite | Frontend development and build tool |
| **Backend** | C# | Backend programming language |
| **Backend** | ASP.NET Core Web API | REST API development |
| **Database** | Supabase PostgreSQL | Database management and data storage |
| **API Documentation** | Swagger / OpenAPI | API testing and documentation |
| **Version Control** | Git | Source code version control |
| **Repository Hosting** | GitHub | Code hosting and collaboration |
| **Development Tools** | Visual Studio Code | Code editing and development |

---

## 🏗️ System Architecture

FarmBid follows a client-server architecture composed of three main layers:

| Layer | Component | Description |
|:---|:---|:---|
| **Presentation Layer** | React + TypeScript + Vite | Provides the user interface for farmers and buyers. |
| **Application Layer** | ASP.NET Core Web API | Handles application logic, API requests, authentication, listings, bidding, and transactions. |
| **Data Layer** | Supabase PostgreSQL | Stores and manages application data, including users, crops, listings, bids, and transactions. |

### System Flow

```text
       FARMERS / BUYERS
               |
               v
     REACT + TYPESCRIPT
         (FRONTEND)
               |
               v
      ASP.NET CORE WEB API
          (BACKEND)
               |
               v
      SUPABASE POSTGRESQL
           (DATABASE)
```

---

## 🗄️ Database Overview

FarmBid uses **Supabase PostgreSQL** as its relational database management system.

The database consists of the following main tables:

| Table | Description |
|:---|:---|
| **user** | Stores user account information and profile details. |
| **crop_category** | Stores agricultural crop categories. |
| **crop** | Stores crop names and their corresponding categories. |
| **harvest_listing** | Stores harvest listings published by farmers. |
| **bid** | Stores buyer bids submitted for harvest listings. |
| **listing_image** | Stores image references associated with harvest listings. |
| **ai_analysis** | Stores AI-generated crop analysis information. |
| **ai_market_report** | Stores AI-generated agricultural market reports. |
| **transaction** | Stores transaction records associated with accepted bids. |

---

## 📁 Project Structure

```text
FarmBid/
│
├── FarmBid.Api/
│   ├── Controllers/
│   ├── Data/
│   ├── DTOs/
│   ├── Models/
│   ├── Repositories/
│   ├── Services/
│   ├── Migrations/
│   └── Program.cs
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── types.ts
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

---

## 🚀 Installation and Setup

Follow these steps to run FarmBid locally.

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/)
- [.NET SDK](https://dotnet.microsoft.com/download)
- [Git](https://git-scm.com/)
- [Visual Studio Code](https://code.visualstudio.com/)

### 1. Clone the Repository

```bash
git clone https://github.com/HaiseSasaki23/Farm-Bid.git
cd Farm-Bid
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd FarmBid.Api
dotnet restore
```

Configure the Supabase PostgreSQL connection string using .NET User Secrets or environment variables. Do not commit database credentials to GitHub.

Run the backend:

```bash
dotnet run
```

Backend API:

```text
http://localhost:5250
```

Swagger Documentation:

```text
http://localhost:5250/swagger
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

Configure the frontend API base URL in your environment configuration:

```env
VITE_API_BASE_URL=http://localhost:5250/api
```

Start the frontend development server:

```bash
npm run dev
```

---

## 💻 Development Commands

### Frontend

| Command | Description |
|:---|:---|
| `npm install` | Installs project dependencies. |
| `npm run dev` | Starts the frontend development server. |
| `npm run typecheck` | Checks TypeScript types. |
| `npm run build` | Builds the frontend for production. |

### Backend

| Command | Description |
|:---|:---|
| `dotnet restore` | Restores backend dependencies. |
| `dotnet build` | Builds the ASP.NET Core project. |
| `dotnet run` | Starts the backend API. |


## 📖 User Guide

FarmBid provides separate functionalities for farmers and buyers to support agricultural trading through an online marketplace.

### 1. Getting Started

1. Open the FarmBid application.
2. Register for an account.
3. Log in using your registered credentials.
4. Access the features available for your account role.

### 2. For Farmers

Farmers can manage their agricultural harvest listings and review bids from interested buyers.

1. Log in using a farmer account.
2. Navigate to the farmer dashboard.
3. Create a new harvest listing.
4. Select a crop category and enter the crop name.
5. Provide the harvest details, including quantity, quality, harvest date, location, and starting price.
6. Add listing images when available.
7. Submit the listing to make it available to buyers.
8. Review bids submitted by interested buyers.
9. Compare offers and manage the bidding process.
10. View transaction records associated with accepted bids.

### 3. For Buyers

Buyers can explore available agricultural products and submit competitive bids.

1. Log in using a buyer account.
2. Navigate to the agricultural marketplace.
3. Browse available harvest listings.
4. View listing details, including crop information, quantity, quality, location, and starting price.
5. Select a listing that matches your requirements.
6. Submit a bid for the selected harvest listing.
7. Monitor your submitted bids and transaction records.

### 4. AI-Powered Market Insights

FarmBid also provides AI-powered features to support agricultural decision-making, including:

- Market insights and agricultural market reports.
- Crop performance analysis.
- Market price trends.

These features help provide additional information for understanding agricultural market conditions.


## 🔌 API Overview

FarmBid uses an ASP.NET Core Web API to handle communication between the frontend application and the Supabase PostgreSQL database.

The API provides endpoints for managing user accounts, crop information, harvest listings, bids, transactions, and AI-powered market insights.

### API Base URL

```text
http://localhost:5250/api
```

### Main API Modules

| Module | Endpoint | Description |
|:---|:---|:---|
| Authentication | `/api/Auth` | User registration and login |
| Crop Management | `/api/Crop` | Retrieve and manage crop information |
| Harvest Listings | `/api/Listing` | Create, view, update, and delete harvest listings |
| Bidding | `/api/Bid` | Submit and manage buyer bids |
| Transactions | `/api/Transaction` | Manage transaction records |
| AI Reports | `/api/AIReport` | Generate and retrieve AI market reports |
| Market Insights | `/api/MarketInsights` | Retrieve agricultural market insights |

### API Documentation

FarmBid uses Swagger / OpenAPI for API documentation and testing.

To explore the available API endpoints locally, run the backend and open:

```text
http://localhost:5250/swagger
```

## 📌 Project Information

| Information    | Details                                                                |
| -------------- | ---------------------------------------------------------------------- |
| Project Name   | FarmBid                                                                |
| Project Type   | Web-Based Agricultural Marketplace and Bidding Platform                |
| Frontend       | React and TypeScript                                                   |
| Backend        | C# ASP.NET Core Web API                                                |
| Database       | Supabase PostgreSQL                                                    |
| Repository     | [FarmBid GitHub Repository](https://github.com/HaiseSasaki23/Farm-Bid) |
| Project Status | Completed Academic Project                                             |

---

## 👥 Development Team

<p align="center">
  The FarmBid project is developed by a team composed of the following members.
</p>

| <div align="center">Ken Frankie G. Mendoza</div> | <div align="center">Lance Kert O. Mendoza</div> | <div align="center">Gian Louie D. Baes</div> |
|:---:|:---:|:---:|
| <img src="assets/team/ken.png" width="180" height="180" alt="Ken"/> | <img src="assets/team/lance.png" width="180" height="180" alt="Lance"/> | <img src="assets/team/gian.png" width="180" height="180" alt="Gian"/> |
| [![GitHub](https://img.shields.io/badge/GitHub-KENFANNN-2E7D32?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Kenfrannn) | [![GitHub](https://img.shields.io/badge/GitHub-SLEEPINGPOTATO17-2E7D32?style=for-the-badge&logo=github&logoColor=white)](https://github.com/sleepingPotato17) | [![GitHub](https://img.shields.io/badge/GitHub-HAISESASAKI23-2E7D32?style=for-the-badge&logo=github&logoColor=white)](https://github.com/HaiseSasaki23) |
---
