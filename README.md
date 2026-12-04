\<!-- FARM BID README HEADER -->

\<p align="center">   \<img src="docs/images/farmbid-banner.png" alt="FarmBid - From Farm to Market" width="100%"> \</p>

\<h2 align="center">Agricultural Marketplace and Bidding Platform\</h2>

\<p align="center">
&#x20; Connecting farmers directly with buyers through a digital marketplace.
\</p>

\<p align="center">
&#x20; \<img src="[https://img.shields.io/badge/PROJECT-FARMBID-315C3B?style=for-the-badge](https://img.shields.io/badge/PROJECT-FARMBID-315C3B?style=for-the-badge)" alt="FarmBid">
&#x20; \<img src="[https://img.shields.io/badge/FRONTEND-REACT-61DAFB?style=for-the-badge&logo=react&logoColor=black](https://img.shields.io/badge/FRONTEND-REACT-61DAFB?style=for-the-badge\&logo=react\&logoColor=black)" alt="React">
&#x20; \<img src="[https://img.shields.io/badge/BACKEND-ASP.NET%20CORE-512BD4?style=for-the-badge&logo=dotnet&logoColor=white](https://img.shields.io/badge/BACKEND-ASP.NET%20CORE-512BD4?style=for-the-badge\&logo=dotnet\&logoColor=white)" alt="ASP.NET Core">
&#x20; \<img src="[https://img.shields.io/badge/DATABASE-SUPABASE-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white](https://img.shields.io/badge/DATABASE-SUPABASE-3FCF8E?style=for-the-badge\&logo=supabase\&logoColor=white)" alt="Supabase">
\</p>

---

## 🌱 About FarmBid


---

## 🌱 About FarmBid

**FarmBid** is a web-based agricultural marketplace and bidding platform designed to bridge the gap between farmers and potential buyers.

The platform allows farmers to showcase their available harvests, provide crop information, set starting prices, and receive competitive bids from interested buyers.

Buyers can explore agricultural products, compare available harvests, and participate in the bidding process.

Our goal is to make agricultural trading more accessible, transparent, and convenient through technology.

## 🍃 Why FarmBid?

Traditional agricultural trading can create challenges for farmers and buyers, particularly when it comes to product accessibility, market opportunities, and price negotiation.

FarmBid aims to provide a centralized digital platform where:

- 🌾 Farmers can showcase their harvests.
- 🛒 Buyers can discover available agricultural products.
- 💰 Buyers can submit competitive bids.
- 🤝 Farmers and buyers can participate in a more accessible trading process.
- 📊 Agricultural information can be organized in one platform.

## 🌻 Core Features

| Feature | Description |
|---|---|
| 🔐 User Authentication | Registration and login functionality |
| 👨‍🌾 Farmer Account | Manage harvest listings and agricultural products |
| 🛒 Buyer Account | Browse products and participate in bidding |
| 🌾 Crop Management | Organize crops through categories |
| 📝 Harvest Listings | Publish crop details, quantity, quality, location, and price |
| 🌱 Custom Crop Registration | Register new crop names when creating listings |
| 💸 Bidding System | Submit and manage bids for available harvests |
| 🤝 Transaction Management | Support the transaction process |
| 🤖 AI Integration | AI-related agricultural marketplace features |

## 🎨 Technology Stack

### Frontend
- React
- TypeScript
- Vite

### Backend
- C#
- ASP.NET Core Web API

### Database
- Supabase
- PostgreSQL

### Development Tools
- Visual Studio Code
- Swagger / OpenAPI
- Git
- GitHub

## 🏗️ System Architecture

FarmBid uses a frontend-backend architecture.

```text
       FARMER / BUYER
              |
              v
    +--------------------+
    |   React Frontend   |
    |   TypeScript       |
    +--------------------+
              |
          HTTP API
              |
              v
    +--------------------+
    | ASP.NET Core API   |
    |   C# Backend       |
    +--------------------+
              |
              v
    +--------------------+
    | Supabase           |
    | PostgreSQL         |
    +--------------------+
```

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

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/)
- [.NET SDK](https://dotnet.microsoft.com/)
- A configured Supabase PostgreSQL project

### 1. Clone the Repository

```bash
git clone https://github.com/HaiseSasaki23/Farm-Bid.git
cd Farm-Bid
```

### 2. Configure and Run the Backend

Navigate to the backend directory:

```bash
cd FarmBid.Api
```

Restore dependencies:

```bash
dotnet restore
```

Configure the Supabase PostgreSQL connection through the required environment configuration or .NET User Secrets.

**Important:** Never commit database passwords, API keys, or other private credentials.

Run the backend:

```bash
dotnet run
```

Local API:

```text
http://localhost:5250
```

Swagger documentation:

```text
http://localhost:5250/swagger
```

### 3. Configure and Run the Frontend

Open another terminal from the repository root:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Configure the frontend API URL in your environment file:

```env
VITE_API_BASE_URL=http://localhost:5250
```

Start the development server:

```bash
npm run dev
```

Open the local development URL displayed in your terminal.

## 🗄️ Database Overview

FarmBid uses **Supabase PostgreSQL** for shared application data.

The database includes the following main entities:

| Entity | Purpose |
|---|---|
| User | Stores user account information |
| Crop Category | Organizes agricultural crop categories |
| Crop | Stores crop information |
| Harvest Listing | Stores available harvest listings |
| Bid | Stores buyer bidding information |
| Listing Image | Stores listing image references |
| AI Analysis | Stores AI analysis information |
| AI Market Report | Stores AI market report information |
| Transaction | Stores transaction records |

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

## 🖼️ Screenshots

Screenshots of the FarmBid application will be added here.

Suggested sections:

- Login and Registration
- Farmer Dashboard
- Buyer Dashboard
- Marketplace
- Create Harvest Listing
- Crop Selection
- Bidding Interface
- Transaction Management

## 👥 Development Team

| Team Member | Role | Responsibilities |
|---|---|---|
| [Mendoza, Ken Frankie G.] | Frontend Developer | UI implementation and frontend integration |
| [Lance Kert O. Mendoza] | Backend Developer | Backend API and database integration |
| [Baes, Gian Louie D.] | AI Developer | AI-related features and integration |

## 📌 Project Information

**Project Name:** FarmBid  
**Project Type:** Web-Based Agricultural Marketplace and Bidding Platform  
**Repository:** [FarmBid on GitHub](https://github.com/HaiseSasaki23/Farm-Bid)

**Project Status:** Academic Software Development Project

---

<p align="center">
  🌱 <strong>FarmBid</strong>
  <br/>
  <em>Growing Opportunities. Connecting Communities.</em>
  <br/>
  🌾
</p>
