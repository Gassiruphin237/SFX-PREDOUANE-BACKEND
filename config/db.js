
const sql = require('mssql/msnodesqlv8');
require('dotenv').config();


const DB_DRIVER_NAME = process.env.DB_DRIVER_NAME;
const DB_SERVER = process.env.DB_SERVER;
const DB_DATABASE = process.env.DB_DATABASE;
const DB_TRUSTED_CONNECTION = process.env.DB_TRUSTED_CONNECTION;
const connectionString = `Driver={${DB_DRIVER_NAME}};Server=${DB_SERVER};Database=${DB_DATABASE};Trusted_Connection=${DB_TRUSTED_CONNECTION};`;

const config = {
    driver: 'msnodesqlv8',
    connectionString: connectionString,
    options: {
        encrypt: false,
        trustServerCertificate: true,
        trustedConnection: DB_TRUSTED_CONNECTION === 'yes' ? true : false,
    }
};

/**
 * Fonction pour établir la connexion à la base de données.
 * @returns {sql.ConnectionPool}
 */
async function connectDB() {
    try {
        const pool = new sql.ConnectionPool(config);
        await pool.connect();
        console.log('Connexion à la base de données SQL Server établie avec succès.');
        return pool;
    } catch (err) {
        console.error('--- ERREUR DE CONNEXION À LA BASE DE DONNÉES ---');
        console.error('Message d\'erreur:', err.originalError ? err.originalError.message : err.message);
        console.error('Vérifiez les variables d\'environnement et l\'installation du driver ODBC.');
        console.error('Configuration utilisée:', config);
        console.error('-------------------------------------------------');

        process.exit(1);
    }
}

module.exports = {
    connectDB,
    sql
};