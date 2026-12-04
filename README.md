# 🌾 FarmBid
### From Farm to Market. A Smarter Way to Trade.

<p align="center">
  <strong>Agricultural Marketplace and Bidding Platform</strong>
  <br/>
  Connecting farmers directly with buyers through a digital marketplace.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/PROJECT-FARMBID-315C3B?style=for-the-badge" alt="FarmBid"/>
  <img src="https://img.shields.io/badge/FRONTEND-REACT-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React"/>
  <img src="https://img.shields.io/badge/BACKEND-ASP.NET%20CORE-512BD4?style=for-the-badge&logo=dotnet&logoColor=white" alt="ASP.NET Core"/>
  <img src="https://img.shields.io/badge/DATABASE-SUPABASE-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase"/>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TYPESCRIPT-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/C%23-512BD4?style=flat-square&logo=csharp&logoColor=white" alt="C Sharp"/>
  <img src="https://img.shields.io/badge/POSTGRESQL-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL"/>
  <img src="https://img.shields.io/badge/VITE-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite"/>
</p>

<p align="center">
  <a href="#-about-farmbid">About</a> ·
  <a href="#-features">Features</a> ·
  <a href="#-technology-stack">Tech Stack</a> ·
  <a href="#-system-architecture">Architecture</a> ·
  <a href="#-database-overview">Database</a> ·
  <a href="#-installation-and-setup">Run It</a> ·
  <a href="#-development-team">Team</a>
</p>

---

## 🌱 About FarmBid

**FarmBid** is a web-based agricultural marketplace and bidding platform designed to bridge the gap between farmers and potential buyers.

The platform allows farmers to showcase their available harvests, provide crop information, set starting prices, and receive competitive bids from interested buyers.

Buyers can explore agricultural products, compare available harvests, and participate in the bidding process.

FarmBid aims to make agricultural trading more accessible, transparent, and convenient by providing a centralized digital marketplace.

## 🎯 Project Objectives

- Connect farmers directly with potential buyers.
- Provide farmers with an online platform to showcase their harvests.
- Allow buyers to discover and explore available agricultural products.
- Enable buyers to submit competitive bids.
- Organize crop information and harvest listings.
- Support a more accessible and transparent agricultural trading process.
- Integrate technology to improve the agricultural marketplace experience.

## 🌻 Features

| Feature | Description |
|---|---|
| 🔐 User Authentication | Supports user registration and login. |
| 👨‍🌾 Farmer Module | Allows farmers to manage their agricultural listings. |
| 🛒 Buyer Module | Allows buyers to browse available harvests. |
| 🌾 Crop Management | Organizes crops according to their categories. |
| 📝 Harvest Listings | Allows farmers to publish crop details, quantities, quality, location, harvest dates, and starting prices. |
| 🌱 Custom Crop Registration | Supports entering and registering new crop names when creating listings. |
| 💰 Bidding System | Allows buyers to submit bids on available harvest listings. |
| 🤝 Transaction Management | Supports the management of marketplace transactions. |
| 🤖 AI Integration | Provides AI-related capabilities for the agricultural marketplace. |

## 🛠️ Technology Stack

### Frontend
- **React** – User interface development.
- **TypeScript** – Type-safe frontend development.
- **Vite** – Frontend development and build tool.

### Backend
- **C#** – Backend programming language.
- **ASP.NET Core Web API** – REST API and application logic.
- **Swagger / OpenAPI** – API documentation and testing.

### Database
- **Supabase** – Hosted database platform.
- **PostgreSQL** – Relational database management system.

### Development Tools
- **Visual Studio Code**
- **Git**
- **GitHub**
- **Node.js and npm**
- **.NET SDK**

## 🏗️ System Architecture

FarmBid follows a frontend-backend architecture in which the frontend communicates with the backend through HTTP requests.

```text
              FARMERS / BUYERS
                     |
                     v
          +----------------------+
          |    REACT FRONTEND    |
          |     TypeScript       |
          +----------------------+
                     |
                  HTTP API
                     |
                     v
          +----------------------+
          |   ASP.NET CORE API   |
          |      C# Backend      |
          +----------------------+
                     |
                     v
          +----------------------+
          |   SUPABASE DATABASE  |
          |     PostgreSQL       |
          +----------------------+
```

The AI component provides the project's AI-related functionality and integrates with the relevant application workflows.

## 📂 Project Structure

```text
Farm-Bid/
│
├── FarmBid.Api/
│   ├── Controllers/
│   ├── Data/
│   ├── Models/
│   ├── Migrations/
│   └── Program.cs
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── types.ts
│   │   └── ...
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

## 🗄️ Database Overview

FarmBid uses **Supabase PostgreSQL** as its shared relational database.

The database contains the following main entities:

| Entity | Description |
|---|---|
| User | Stores user account information. |
| Crop Category | Organizes agricultural crops into categories. |
| Crop | Stores crop names and related information. |
| Harvest Listing | Stores available agricultural harvest listings. |
| Bid | Stores buyer bids submitted for listings. |
| Listing Image | Stores listing image information. |
| AI Analysis | Stores AI analysis information. |
| AI Market Report | Stores AI-generated market report information. |
| Transaction | Stores transaction records. |

## 🚀 Installation and Setup

Follow the instructions below to run FarmBid locally.

### Prerequisites

Make sure the following tools are installed:

- [Git](https://git-scm.com/)
- [Node.js and npm](https://nodejs.org/)
- [.NET SDK](https://dotnet.microsoft.com/download)
- A configured Supabase PostgreSQL database

### 1. Clone the Repository

```bash
git clone https://github.com/HaiseSasaki23/Farm-Bid.git
cd Farm-Bid
```

### 2. Backend Setup

Navigate to the backend project directory:

```bash
cd FarmBid.Api
```

Restore the project dependencies:

```bash
dotnet restore
```

Configure the Supabase PostgreSQL connection using the required environment configuration or .NET User Secrets.

**Important:** Do not commit database passwords, API keys, or other sensitive credentials to GitHub.

Run the backend:

```bash
dotnet run
```

The local backend API is configured to run at:

```text
http://localhost:5250
```

Swagger API documentation:

```text
http://localhost:5250/swagger
```

### 3. Frontend Setup

Open another terminal from the repository root and navigate to the frontend directory:

```bash
cd frontend
```

Install the required dependencies:

```bash
npm install
```

Configure the frontend API base URL in the appropriate environment file:

```env
VITE_API_BASE_URL=http://localhost:5250
```

Start the frontend development server:

```bash
npm run dev
```

Open the local development URL displayed in your terminal.

## 🧪 Development Commands

### Frontend Type Checking

```bash
cd frontend
npm run typecheck
```

### Frontend Production Build

```bash
npm run build
```

### Backend Build

```bash
cd FarmBid.Api
dotnet build
```

## 🔌 API Documentation

FarmBid provides REST API endpoints through its ASP.NET Core Web API backend.

Developers can use Swagger UI to inspect and test the available endpoints, request parameters, and response formats.

Local Swagger URL:

```text
http://localhost:5250/swagger
```

## 📸 Screenshots

Application screenshots may be added here to demonstrate the implemented FarmBid interfaces.

Suggested screenshots:

- Login and Registration
- Farmer Dashboard
- Buyer Dashboard
- Agricultural Marketplace
- Create Harvest Listing
- Crop Selection and Registration
- Bidding Interface
- Transaction Management

## 👥 Development Team

FarmBid is developed through collaboration among three main development roles.

| Role | Responsibilities |
|---|---|
| **Ken Frankie G. Mendoza** | Develops the user interface, implements frontend components, manages client-side interactions, and integrates the frontend with backend API services. |
| **Lance Kert O. Mendoza** | Develops REST API endpoints, implements application logic, manages database integration, and handles server-side operations. |
| **Gian Louie D. Baes** | Develops and integrates AI-related functionalities that support the FarmBid agricultural marketplace. |

### Contributors

- Frontend Developer – [Name]
- Backend Developer – [Name]
- AI Developer – [Name]

## 📌 Project Information

| Information | Details |
|---|---|
| Project Name | FarmBid |
| Project Type | Web-Based Agricultural Marketplace and Bidding Platform |
| Frontend | React and TypeScript |
| Backend | C# ASP.NET Core Web API |
| Database | Supabase PostgreSQL |
| Repository | [FarmBid GitHub Repository](https://github.com/HaiseSasaki23/Farm-Bid) |
| Project Status | Academic Software Development Project |

---

<p align="center">
  <strong>🌾 FarmBid</strong>
  <br/>
  <em>Growing Opportunities. Connecting Communities.</em>
  <br/>
  Built to connect farmers and buyers through technology.
</p>
