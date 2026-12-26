# StockPulse – Inventory Management System

StockPulse is a MERN stack-based inventory management application designed to help businesses manage products, categories, stock levels, purchases, sales, and inventory transactions from a single dashboard.

The application provides a simple interface for managing inventory and tracking stock movements, with authentication and role-based access.

---

## Features and Functionality

- **User Authentication:** User registration and login with JWT-based authentication.
- **Dashboard:** View inventory statistics, total products, categories, and low-stock information.
- **Product Management:** Add, view, update, delete, and search products.
- **Category Management:** Create, view, and manage product categories.
- **Stock Management:** Record stock-in and stock-out operations.
- **Inventory Transactions:** Track purchase and sale-related inventory activities.
- **Stock History:** View previous stock movements and quantity changes.
- **Search and Filtering:** Search products and filter them by category and stock status.
- **Pagination:** Navigate through product records.
- **Role Management:** Support for Admin and Staff roles.

---

## Technologies Used

| Area | Technologies |
|---|---|
| Frontend | React.js, HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Token (JWT), bcryptjs |
| API Communication | Axios, REST APIs |
| Routing | React Router |
| Security | Helmet, CORS |
| Development Tools | VS Code, Git, GitHub, Code0 |
| UI Icons | Lucide React |

---

## Application Architecture

StockPulse follows a client-server architecture.

```text
                 StockPulse
                      |
          +-----------+-----------+
          |                       |
     React Frontend          Express Backend
          |                       |
     React Router             API Routes
          |                       |
     Components              Controllers
          |                       |
     Axios API Calls          Middleware
          |                       |
          +-----------------------+
                      |
                  Mongoose
                      |
                  MongoDB
```

### Project Structure

```text
StockPulse/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## Setup and Installation

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB Atlas account or a local MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate to the project folder:

```bash
cd StockPulse
```

### 2. Backend Setup

Open a terminal:

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend server:

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` folder if your frontend uses an environment variable for the API URL:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the React development server:

```bash
npm run dev
```

The frontend will run at the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

---

## How to Run the Application

1. Start the MongoDB database or ensure your MongoDB Atlas connection is configured.
2. Start the backend server from the `server` folder.
3. Start the frontend from the `client` folder.
4. Open the frontend URL in your browser.
5. Register a user account and log in.
6. Explore the dashboard, products, categories, and inventory features.

---

## Application Screenshots

Add your application screenshots in the sections below.

### 1. Login and Registration

<!-- Add Login and Registration screenshots here -->

### 2. Dashboard

<!-- Add Dashboard screenshot here -->

### 3. Product Management

<!-- Add Products and Add/Edit Product screenshots here -->

### 4. Category Management

<!-- Add Categories screenshot here -->

### 5. Stock Management

<!-- Add Stock Management screenshot here -->

### 6. Inventory Transactions and Stock History

<!-- Add Inventory Transactions and Stock History screenshots here -->

---

## AI Development Experience – Code0

During the development of StockPulse, I used the Code0 VS Code Extension as an AI development assistant to review my code, identify possible issues, understand application workflows, and prepare test cases.

I used Code0 to support development and debugging while independently checking the suggestions against my project files.

### Specific Tasks Performed Using Code0

**1. Backend Code Review**

Used Code0 to review Express routes, controllers, middleware, and identify issues related to validation, authentication, authorization, and error handling.

**2. React Frontend Review**

Used Code0 to review React components such as Products, Categories, Login, Register, Dashboard, and Inventory Transactions. It helped identify improvements in state management, API integration, loading states, and navigation.

**3. MongoDB and Mongoose Review**

Used Code0 to analyze Product, Category, User, and StockMovement models, including schema validation, database relationships, unique constraints, and transaction consistency.

**4. Purchase and Sale Workflow Investigation**

Used Code0 to trace the purchase and sale workflow from the React form to the Express API and MongoDB. It helped identify a mismatch between stock adjustment operations and financial transaction records.

**5. Testing Plan Preparation**

Used Code0 to prepare test cases for user authentication, product and category CRUD operations, purchase and sale APIs, insufficient stock validation, stock history, and unauthorized requests.

### How Code0 Helped

Code0 helped me:
- Identify possible bugs and code quality issues.
- Understand how frontend and backend components communicate.
- Improve my understanding of API validation and error handling.
- Analyze database relationships and transaction operations.
- Prepare a structured testing plan.

I independently reviewed the suggested findings in my source code to understand the issues and decide which improvements were needed.

---

## Testing

The main application workflows to be tested include:

- User registration and login.
- Product creation, updating, listing, and deletion.
- Category creation and management.
- Stock-in and stock-out operations.
- Insufficient stock validation.
- Stock history and transaction records.
- Unauthorized API requests.

Test results and known limitations should be documented based on actual execution.

---

## Future Improvements

- Add automated API and frontend tests.
- Improve centralized error handling.
- Add pagination to stock and transaction history.
- Improve role-based permissions.
- Add more detailed inventory and sales reports.
- Deploy the application for public access.


---


Name :

**D. Shiva Sai Anmol**


Hyderabad, India

=======
## Author

**D. Shiva Sai Anmol**

B.Tech – Computer Science and Engineering (AI & ML)

Hyderabad, India

Screen shoots -

![alt text](image.png)

![alt text](image-1.png)

![alt text](image-2.png)

![alt text](image-3.png)

![alt text](image-4.png)

