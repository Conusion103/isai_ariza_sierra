-- Creating database isai_ariza_sierra
-- CREATE DATABASE isai_ariza_sierra;

-- Use the specific database for the project
USE isai_ariza_sierra;

-- First, drop all tables in the correct dependent order to avoid foreign key errors
DROP TABLE IF EXISTS invoices;
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS platforms_used;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS online_user;


-- Create independent (parent) tables first
-- Table for system users who can log in with roles (admin or client)
CREATE TABLE online_user (
  id_user INT PRIMARY KEY AUTO_INCREMENT,
  name_user VARCHAR(255),
  type_of_document ENUM('CC','TI','CE','PEP','DIE'),
  identification VARCHAR(50),
  email VARCHAR(100) UNIQUE,
  password_ VARCHAR(20),
  role_ ENUM('admin','client')
);

-- Table for customers with personal info
CREATE TABLE customers (
  id_customer INT AUTO_INCREMENT PRIMARY KEY,
  name_customer VARCHAR(255),
  identification VARCHAR(100) UNIQUE,
  direction VARCHAR(255),
  number_phone VARCHAR(100) UNIQUE,
  email VARCHAR(255) UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
-- Table for bank platforms 
CREATE TABLE platforms_used (
  id_platform INT AUTO_INCREMENT PRIMARY KEY,
  name_platform VARCHAR(100) UNIQUE
);
-- Create dependent tables with foreign keys.
-- Table for transactions, referencing platforms.
CREATE TABLE transactions (
  id_transaction VARCHAR(100) PRIMARY KEY,
  transaction_date_hour VARCHAR(255),
  transaction_amount DECIMAL(12,2), 
  transaction_state  ENUM("Completada","Fallida","Pendiente"),
  transaction_type ENUM("Pago de Factura"),
  id_platform int,
  FOREIGN KEY (id_platform) REFERENCES platforms_used(id_platform),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table bills or invoices of the customers
CREATE TABLE invoices ( 
  invoice_number VARCHAR(255) PRIMARY KEY,
  billing_period VARCHAR(100),
  invoiced_amount DECIMAL(12,2),
  amount_paied DECIMAL(12,2),
  id_transaction varchar(100),
  FOREIGN KEY (id_transaction) REFERENCES transactions(id_transaction),
  id_customer int,
  FOREIGN KEY (id_customer) REFERENCES customers(id_customer),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
