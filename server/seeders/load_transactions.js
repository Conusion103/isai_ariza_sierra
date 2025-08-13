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
 * Function to upload transactions from the CSV file to the database.
 */
export const uploadTransactions = () => {
    // Resolve the path of the CSV file
    const archivoCSV = path.resolve('server/data/csv/transacciones.csv');
    const transactions = [];

    // Define required columns expected in the CSV file
    const columnasTransacciones = ['id_transaction','transaction_date_hour','transaction_amount','transaction_state','transaction_type','id_platform'];

    return new Promise((resolve, reject) => {
        // Create a read stream and pipe through csv-parser
        fs.createReadStream(archivoCSV)
            .pipe(csvParser())
            .on('data', (row) => {
                // Validate that the CSV row contains the required columns
                try {
                    validarColumnasCSV(Object.keys(row), columnasTransacciones);
                } catch (e) {
                    reject(e); // Reject the promise if columns do not match
                }

                // Prepare the row data to insert into database
                transactions.push([
                    row.id_transaction,
                    row.transaction_date_hour,
                    row.transaction_amount,
                    row.transaction_state,
                    row.transaction_type,
                    row.id_platform

                ]);
            })
            .on('end', () => {
                // Insert multiple transactions in a single query after reading the entire file
                if (transactions.length === 0) {
                    console.log('⚠️ No transactions found in the CSV file.');
                    return resolve();
                }

                const sql = `
          INSERT INTO transactions (
            id_transaction,
            transaction_date_hour,
            transaction_amount,
            transaction_state,
            transaction_type,
            id_platform

            
          ) VALUES ?
        `;

                // First delete all existing transactions, then insert new ones
                pool.query('DELETE FROM transactions')
                    .then(() => pool.query(sql, [transactions]))
                    .then(() => {
                        console.log(`✅ Successfully inserted ${transactions.length} transactions.`);
                        resolve();
                    })
                    .catch((error) => {
                        console.error('❌ Error inserting transactions:', error.message);
                        reject(error);
                    });
            })
            .on('error', (err) => {
                console.error('❌ Error reading the CSV file:', err.message);
                reject(err);
            });
    });
};