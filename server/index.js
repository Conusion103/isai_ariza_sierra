import { try_conection } from "./conection_db.js";
import { pool } from "./conection_db.js";
import express from "express";
import cors from "cors";

const app = express();

// Enable CORS for your frontend origin
app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

// Enable JSON body parsing
app.use(express.json());

// Basic test route
app.get("/", (req, res) => {
  console.log("Hello world, system started");
  res.send("hello world, system started");
});

/**
 * GET /prestamos
 * Retrieve all customers
 */

app.get("/customers", (req, res) => {
  const query = `
  SELECT * FROM customers
  `;
  pool
    .query(query)
    .then(([rows]) => {
      res.json(rows);
    })
    .catch((error) => {
      res.json({
        status: "error",
        endpoint: req.originalUrl,
        method: req.method,
        message: error.message,
      });
    });
});

// This function post a customer
app.post("/customers", (req, res) => {
  const {
    id_customer,
    name_customer,
    identification,
    direction,
    number_phone,
    email,
  } = req.body;

  const query = `
  INSERT INTO customers (    
    id_customer,
    name_customer,
    identification,
    direction,
    number_phone ,
    email 
    ) 
  VALUES(?, ?, ?, ?, ?, ?) 
  `;

  const valueCustomer = [
    id_customer,
    name_customer,
    identification,
    direction,
    number_phone,
    email,
  ];

  pool
    .query(query, valueCustomer)
    .then(() => {
      res.status(201).json({
        mensaje: "User registered successfully",
      });
    })
    .catch((error) => {
      res.status(500).json({
        status: "error",
        endpoint: req.originalUrl,
        method: req.method,
        message: error.message,
      });
    });
});

// This function update a customer
app.put("/customers", (req, res) => {
  const {
    id_customer,
    name_customer,
    identification,
    direction,
    number_phone,
    email,
  } = req.body;

  const query = `
  UPDATE customers 
  SET  id_customer = ?,
    name_customer = ?,
    identification = ?,
    direction = ?,
    number_phone = ?,
    email = ? WHERE id_customer = ?


  `;

  const valueCustomer = [
    id_customer,
    name_customer,
    identification,
    direction,
    number_phone,
    email,
    id_customer,
  ];

  pool
    .query(query, valueCustomer)
    .then(() => {
      res.status(202).json({
        mensaje: "User updated successfully",
      });
    })
    .catch((error) => {
      res.status(500).json({
        status: "error",
        endpoint: req.originalUrl,
        method: req.method,
        message: error.message,
      });
    });
});

// This function delete a customer
app.delete("/customers/:id_customer", (req, res) => {
  const { id_customer } = req.params;
  const query = `
  DELETE FROM customers WHERE id_customer = ? `;

  const valueCustomer = [id_customer];

  pool
    .query(query, valueCustomer)
    .then((result) => {
      if (result.affectedRows != 0) {
        return res.json({ mensaje: "User deleted" });
      }
    })
    .catch((error) => {
      res.status(500).json({
        status: "error",
        endpoint: req.originalUrl,
        method: req.method,
        message: error.message,
      });
    });
});

/**
 * GET /amount_paid
 * Retrieve all active amount paid for customer
 */
app.get("/amount_paid", (req, res) => {
  const query = `
  SELECT 
    i.id_customer,
    c.name_customer,
    i.invoice_number,
    i.id_transaction,
    i.invoiced_amount,
    i.amount_paied

  FROM invoices i
  JOIN customers c ON i.id_customer = c.id_customer;
  `;

  pool
    .query(query)
    .then(([rows]) => {
      res.json(rows);
    })
    .catch((error) => {
      res.json({
        status: "error",
        endpoint: req.originalUrl,
        method: req.method,
        message: error.message,
      });
    });
});

/**
 * GET /pending_pay
 * Retrieve all active pending payment for customer
 */
app.get("/pending_payments", (req, res) => {
  const query = `
  SELECT 
    i.id_customer,
    c.name_customer,
    i.invoice_number,
    i.billing_period,
    i.invoiced_amount,
    i.amount_paied,
    i.id_transaction
  FROM invoices i
  JOIN customers c ON i.id_customer = c.id_customer
  WHERE invoiced_amount > amount_paied; 
  `;

  pool
    .query(query)
    .then(([rows]) => {
      res.json(rows);
    })
    .catch((error) => {
      res.json({
        status: "error",
        endpoint: req.originalUrl,
        method: req.method,
        message: error.message,
      });
    });
});


/**
 * GET /pending_pay
 * Retrieve all active payment for customer from nequi
 */
app.get("/nequi_payments", (req, res) => {
  const query = `
  SELECT 
    i.id_customer,
    c.name_customer,
    i.invoice_number,
    i.amount_paied,
    i.id_transaction,
    p.name_platform
  FROM invoices i
  JOIN customers c ON i.id_customer = c.id_customer
  JOIN transactions t ON i.id_transaction = t.id_transaction
  JOIN platforms_used p ON t.id_platform = p.id_platform
  WHERE name_platform = 'nequi'
  `;

  pool
    .query(query)
    .then(([rows]) => {
      res.json(rows);
    })
    .catch((error) => {
      res.json({
        status: "error",
        endpoint: req.originalUrl,
        method: req.method,
        message: error.message,
      });
    });
});


/**
 * GET /pending_pay
 * Retrieve all active payment for customer from nequi
 */
app.get("/daviplata_payments", (req, res) => {
  const query = `
  SELECT 
    i.id_customer,
    c.name_customer,
    i.invoice_number,
    i.amount_paied,
    i.id_transaction,
    p.name_platform
  FROM invoices i
  JOIN customers c ON i.id_customer = c.id_customer
  JOIN transactions t ON i.id_transaction = t.id_transaction
  JOIN platforms_used p ON t.id_platform = p.id_platform
  WHERE name_platform = 'daviplata'
  `;

  pool
    .query(query)
    .then(([rows]) => {
      res.json(rows);
    })
    .catch((error) => {
      res.json({
        status: "error",
        endpoint: req.originalUrl,
        method: req.method,
        message: error.message,
      });
    });
});

// app.post("/amount_paid", (req, res) => {
//   const {
//     invoice_number,
//     billing_period,
//     invoiced_amount,
//     amount_paied,
//     id_transaction,
//     id_customer,
//   } = req.body;

//   const insertBill = `
//     INSERT INTO  invoices (invoice_number,
//     billing_period,
//     invoiced_amount,
//     amount_paied,
//     id_transaction,
//     id_customer)
//       VALUES (?, ? , ? , ? , ?, ?)

//   `;
//   const value_bill = [
//     invoice_number,
//     billing_period,
//     invoiced_amount,
//     amount_paied,
//     id_transaction,
//     id_customer,
//   ];
//   pool
//     .query(insertBill, value_bill)
//     .then(() => {
//       res.status(201).json({ message: "User created successfully" });
//     })
//     .catch((error) => {
//       console.error("Error inserting user:", error);
//       res.status(500).json({ error: "Error inserting user" });
//     });
// });

// app.put("/amount_paid", (req, res) => {
//   const {
//     invoice_number,
//     billing_period,
//     invoiced_amount,
//     amount_paied,
//     id_transaction,
//     id_customer,
//   } = req.body;

//   const updateBill = `
//     UPDATE invoices
//     SET amount_paied = ? WHERE id_transaction = ?
//   `;
// });

app.listen(3002, () => {
  console.log(
    "El servidor ya inicio y esta corriendo en http://localhost:3002"
  );
});
