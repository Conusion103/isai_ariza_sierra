# 💰 Financial Transactions Management System

Financial Transactions Management System is a web-based application for managing payment records from fintech platforms such as **Nequi** and **Daviplata**.  
It includes data normalization (1NF, 2NF, 3NF), a MySQL relational database, bulk CSV data loading, a CRUD API, and advanced SQL queries to meet client needs.  
The backend is built with **Node.js**, **Express**, and **MySQL**, while **Postman** is used for API testing.

---

## 📁 Project Structure

ISAI_ARIZA_SIERRA/  
├── docs/  
│   ├── $Diagrama sin título.drawio.bkp           # Backup del diagrama ERD  
│   ├── isai_ariza_sierra.db.sql                  # Script SQL (DDL y datos)  
│   ├── isai_ariza_sierra.postman_collection.json # Colección de Postman  
│   ├── prueba_de_desempeño_db.drawio              # Diagrama ERD  
├── node_modules/  
├── server/  
│   ├── index.js                                  # Servidor Express (CRUD + consultas avanzadas)  
│   ├── conection_db.js                           # Conexión a MySQL  
├── data/  
│   ├── csv/  
│   │   ├── facturas.csv  
│   │   ├── plataformas.csv  
│   │   ├── transacciones.csv  
│   │   └── usuarios.csv  
│   ├── excel/  
│   │   ├── facturas.ods  
│   │   ├── plataformas.ods  
│   │   ├── transacciones.ods  
│   │   └── usuarios.ods  
├── seeders/  
│   ├── load_bills.js  
│   ├── load_platforms.js  
│   ├── load_transactions.js  
│   ├── load_users.js  
│   └── run_seeders.js  
├── .env  
├── .gitignore  
├── data.xlsx  
├── Enunciado Prueba de Desempeño.pdf  
├── index.html                                    # Frontend simple (Dashboard CRUD)  
├── package-lock.json  
├── package.json  
└── README.md  

---

## ⚙️ Getting Started

### 📦 Install dependencies
```bash
npm install
```

### 🗄 Create the MySQL database
```sql
SOURCE ./docs/isai_ariza_sierra.db.sql;
```

### 📥 Bulk load data from CSV
```sql
LOAD DATA LOCAL INFILE './data/csv/usuarios.csv'
INTO TABLE customers
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS;
```

### 🚀 Start the backend API
```bash
node server/index.js
```
> This will start the Express server using the configuration in `server/index.js`.

### 🧪 Test endpoints in Postman
Import the provided Postman collection from `docs/isai_ariza_sierra.postman_collection.json` and test:
- CRUD for selected entity.
- Advanced SQL queries.

---

## 🛠 Technologies Used
- **MySQL** – Relational database
- **Node.js + Express.js** – Backend server and routing
- **csv-parser** – Bulk CSV parsing
- **dotenv** – Environment variable management
- **Postman** – API testing
- **draw.io** – ERD creation

---

## 📊 Database Normalization

**First Normal Form (1NF)**  
- Removed multi-valued cells, ensured atomic values.

**Second Normal Form (2NF)**  
- Created separate tables for `customers`, `platforms_used`, `invoices`, and `transactions`.
... (33 líneas restantes)
