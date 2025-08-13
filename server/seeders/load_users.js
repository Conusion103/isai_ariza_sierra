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
 * Function to upload users from the CSV file to the database.
 */
export const uploadUsers = () => {
    // Resolve the path of the CSV file
    const archivoCSV = path.resolve('server/data/csv/usuarios.csv');
    const users = [];

    // Define required columns expected in the CSV file
    const columnasUsuarios = ['id_customer','name_customer','identification','direction','number_phone','email'];

    return new Promise((resolve, reject) => {
        // Create a read stream and pipe through csv-parser
        fs.createReadStream(archivoCSV)
            .pipe(csvParser())
            .on('data', (row) => {
                // Validate that the CSV row contains the required columns
                try {
                    validarColumnasCSV(Object.keys(row), columnasUsuarios);
                } catch (e) {
                    reject(e); // Reject the promise if columns do not match
                }

                // Prepare the row data to insert into database
                users.push([
                    row.id_customer,
                    row.name_customer,
                    row.identification,
                    row.direction,
                    row.number_phone,
                    row.email

                ]);
            })
            .on('end', () => {
                // Insert multiple users in a single query after reading the entire file
                if (users.length === 0) {
                    console.log('⚠️ No users found in the CSV file.');
                    return resolve();
                }

                const sql = `
          INSERT INTO customers (
            id_customer,
            name_customer,
            identification,
            direction,
            number_phone,
            email

          ) VALUES ?
        `;

                // First delete all existing users, then insert new ones
                pool.query('DELETE FROM customers')
                    .then(() => pool.query(sql, [users]))
                    .then(() => {
                        console.log(`✅ Successfully inserted ${users.length} users.`);
                        resolve();
                    })
                    .catch((error) => {
                        console.error('❌ Error inserting users:', error.message);
                        reject(error);
                    });
            })
            .on('error', (err) => {
                console.error('❌ Error reading the CSV file:', err.message);
                reject(err);
            });
    });
};