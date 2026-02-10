const { connectDB, sql } = require('../config/db');

async function getAllHsCodes() {
    const pool = await connectDB();
    return await pool.request().query('SELECT * FROM [dbo].[VHSCodes] ORDER BY [Date_Creation] DESC');
}

async function getHsCodeById(id) {
    const pool = await connectDB();
    const result = await pool.request()
        .input('id', sql.Int, id)
        .query('SELECT * FROM [dbo].[VHSCodes] WHERE [ID_HS_Code] = @id');
    return result.recordset[0];
}

async function createHsCode(data, userId) {
    const pool = await connectDB();
    const sessionID = parseInt(userId);

    try {
        const insertResult = await pool.request()
            .input('hscode', sql.NVarChar, data.hsCode)
            .input('libelle', sql.NVarChar, data.libelleHsCode) 
            .input('session', sql.Int, sessionID)
           .query(`
                INSERT INTO [dbo].[THSCodes] (
                    [HS Code], 
                    [Libelle HS Code], 
                    [Entite], 
                    [Session], 
                    [Date Creation]
                )
                VALUES (
                    @hscode, 
                    @libelle, 
                    0, 
                    @session, 
                    GETDATE()
                );
                
                SELECT SCOPE_IDENTITY() AS id;
            `);
        const newId = insertResult.recordset[0].id;

        // On retourne l'objet complet depuis la vue
        return await getHsCodeById(newId);
        
    } catch (error) {
        console.error("Erreur lors de la création du HS Code:", error.message);
        throw error;
    }
}

/**
 * Insertion massive (Bulk) de HS Codes
 */
async function bulkInsertHsCodes(codesArray, userId) {
    const pool = await connectDB();
    const sessionID = parseInt(userId);

    const table = new sql.Table('[dbo].[THSCodes]');
    
    table.columns.add('HS Code', sql.NVarChar(50), { nullable: false });
    table.columns.add('Libelle HS Code', sql.NVarChar(sql.MAX), { nullable: false });
    table.columns.add('Entite', sql.Int, { nullable: false });
    table.columns.add('Session', sql.Int, { nullable: false });
    table.columns.add('Date Creation', sql.DateTime, { nullable: false });

    const now = new Date();
    codesArray.forEach(item => {
        table.rows.add(
            item.hsCode, 
            item.libelleHsCode, 
            0, 
            sessionID, 
            now
        );
    });

    try {
        const request = new sql.Request(pool);
        return await request.bulk(table);
    } catch (error) {
        console.error("Erreur lors de l'importation massive (Service):", error.message);
        throw error;
    }
}

// Mettre à jour un HS Code
async function updateHsCode(id, data) {
    const pool = await connectDB();
    const result = await pool.request()
        .input('id', sql.Int, id)
        .input('hscode', sql.NVarChar, data.hsCode)
        .input('libelle', sql.NVarChar, data.libelleHsCode)
        .query(`
            UPDATE [dbo].[THSCodes]
            SET [HS Code] = @hscode, 
                [Libelle HS Code] = @libelle,
                [Entite] = 0
            WHERE [ID HS Code] = @id
        `);
    return result.rowsAffected[0] > 0;
}

// Supprimer un HS Code
async function deleteHsCode(id) {
    const pool = await connectDB();
    const result = await pool.request()
        .input('id', sql.Int, id)
        .query('DELETE FROM [dbo].[THSCodes] WHERE [ID HS Code] = @id');
    return result.rowsAffected[0] > 0;
}

module.exports = {
    getAllHsCodes,
    getHsCodeById,
    createHsCode,
    updateHsCode,
    deleteHsCode,
    bulkInsertHsCodes
};