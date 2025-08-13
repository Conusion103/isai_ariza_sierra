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
 * Function to upload platforms from the CSV file to the database.
 */
export const uploadPlatforms = () => {
    // Resolve the path of the CSV file
    const archivoCSV = path.resolve('server/data/csv/plataformas.csv');
    const platforms = [];

    // Define required columns expected in the CSV file
    const columnasPlataformas = ['id_platform','name_platform'];

    return new Promise((resolve, reject) => {
        // Create a read stream and pipe through csv-parser
        fs.createReadStream(archivoCSV)
            .pipe(csvParser())
            .on('data', (row) => {
                // Validate that the CSV row contains the required columns
                try {
                    validarColumnasCSV(Object.keys(row), columnasPlataformas);
                } catch (e) {
                    reject(e); // Reject the promise if columns do not match
                }

                // Prepare the row data to insert into database
                platforms.push([
                    row.id_platform,
                    row.name_platform
                ]);
            })
            .on('end', () => {
                // Insert multiple platforms in a single query after reading the entire file
                if (platforms.length === 0) {
                    console.log('⚠️ No platforms found in the CSV file.');
                    return resolve();
                }

                const sql = `
          INSERT INTO platforms_used (
            id_platform,
            name_platform
          ) VALUES ?
        `;

                // First delete all existing platforms, then insert new ones
                pool.query('DELETE FROM platforms_used')
                    .then(() => pool.query(sql, [platforms]))
                    .then(() => {
                        console.log(`✅ Successfully inserted ${platforms.length} platforms.`);
                        resolve();
                    })
                    .catch((error) => {
                        console.error('❌ Error inserting platforms:', error.message);
                        reject(error);
                    });
            })
            .on('error', (err) => {
                console.error('❌ Error reading the CSV file:', err.message);
                reject(err);
            });
    });
};