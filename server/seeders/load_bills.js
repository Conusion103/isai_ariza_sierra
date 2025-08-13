/* This file will upload data to the database */
import fs from 'fs';
import path from 'path';
import csvParser from 'csv-parser';
import { pool } from '../conection_db.js';

/**
 * Function to validate that CSV columns match the table columns.
 * @param {Array} columnasCSV - The columns from the CSV file.
 * @param {Array} columnasTabla - The columns from the database table.
 */
function validarColumnasCSV(columnasCSV, columnasTabla) {
    // Find columns missing in the CSV compared to the table
    const columnasFaltantes = columnasTabla.filter(col => !columnasCSV.includes(col));
    if (columnasFaltantes.length > 0) {
        throw new Error(`❌ The following columns are missing in the CSV file: ${columnasFaltantes.join(', ')}`);
    }
}

/**
 * Function to upload bills from the CSV file to the database.
 */
export const uploadBills = () => {
    // Resolve the path of the CSV file
    const archivoCSV = path.resolve('server/data/csv/facturas.csv');
    const bills = [];

    // Define required columns expected in the CSV file
    const columnasFacturas = ['invoice_number','billing_period','invoiced_amount','amount_paied','id_transaction','id_customer'];

    return new Promise((resolve, reject) => {
        // Create a read stream and pipe through csv-parser
        fs.createReadStream(archivoCSV)
            .pipe(csvParser())
            .on('data', (row) => {
                // Validate that the CSV row contains the required columns
                try {
                    validarColumnasCSV(Object.keys(row), columnasFacturas);
                } catch (e) {
                    reject(e); // Reject the promise if columns do not match
                }

                // Prepare the row data to insert into database
                bills.push([
                    row.invoice_number,
                    row.billing_period,
                    row.invoiced_amount,
                    row.amount_paied,
                    row.id_transaction,
                    row.id_customer
                ]);
            })
            .on('end', () => {
                // Insert multiple bills in a single query after reading the entire file
                if (bills.length === 0) {
                    console.log('⚠️ No bills found in the CSV file.');
                    return resolve();
                }

                const sql = `
          INSERT INTO invoices (
            invoice_number,
            billing_period,
            invoiced_amount,
            amount_paied,
            id_transaction,
            id_customer
            

          ) VALUES ?
        `;

                // First delete all existing bills, then insert new ones
                pool.query('DELETE FROM invoices')
                    .then(() => pool.query(sql, [bills]))
                    .then(() => {
                        console.log(`✅ Successfully inserted ${bills.length} bills.`);
                        resolve();
                    })
                    .catch((error) => {
                        console.error('❌ Error inserting bills:', error.message);
                        reject(error);
                    });
            })
            .on('error', (err) => {
                console.error('❌ Error reading the CSV file:', err.message);
                reject(err);
            });
    });
};