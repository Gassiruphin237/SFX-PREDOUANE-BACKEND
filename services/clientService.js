const { connectDB, sql } = require('../config/db');

async function getAllClients() {
    const pool = await connectDB();
    return await pool.request().query('SELECT * FROM [dbo].[TClients] ORDER BY [Date Creation] DESC');
}

async function getClientById(id) {
    const pool = await connectDB();
    const result = await pool.request()
        .input('id', sql.Int, id)
        .query('SELECT * FROM [dbo].[TClients] WHERE [ID Client] = @id');
    return result.recordset[0];
}

async function createClient(data, userId) {
    const pool = await connectDB();
    const sessionID = parseInt(userId);

    try {
        const insertResult = await pool.request()
            .input('nom', sql.NVarChar, data.nomClient)
            .input('session', sql.Int, sessionID)
            .query(`
                INSERT INTO [dbo].[TClients] (
                    [Nom Client], 
                    [Entite], 
                    [Session], 
                    [Date Creation]
                )
                VALUES (
                    @nom, 
                    0, -- On force l'ID 0 ici (DEFAULT ENTITY)
                    @session, 
                    GETDATE()
                );
                
                SELECT SCOPE_IDENTITY() AS id;
            `);

        const newId = insertResult.recordset[0].id;

        const result = await pool.request()
            .input('id', sql.Int, newId)
            .query('SELECT * FROM [dbo].[TClients] WHERE [ID Client] = @id');

        return result.recordset[0];
    } catch (error) {
        console.error("Erreur lors de la création du client:", error.message);
        throw error;
    }
}
async function updateClient(id, data) {
    const pool = await connectDB();
    const result = await pool.request()
        .input('id', sql.Int, id)
        .input('nom', sql.NVarChar, data.nomClient)
        .query(`
            UPDATE [dbo].[TClients]
            SET [Nom Client] = @nom, 
                [Entite] = 0 
            WHERE [ID Client] = @id
        `);
    return result.rowsAffected[0] > 0;
}
async function deleteClient(id) {
    const pool = await connectDB();
    const result = await pool.request()
        .input('id', sql.Int, id)
        .query('DELETE FROM [dbo].[TClients] WHERE [ID Client] = @id');
    return result.rowsAffected[0] > 0;
}
async function assignRegime(clientId, regimeId, userId) {
    const pool = await connectDB();
    const sessionID = parseInt(userId);

    try {
        // 1. Vérifier si l'association existe déjà
        const checkExist = await pool.request()
            .input('clientId', sql.Int, clientId)
            .input('regimeId', sql.Int, regimeId)
            .query(`
                SELECT TOP 1 1 
                FROM [dbo].[TRegimesClients] 
                WHERE [Client] = @clientId 
                AND [Regime Declaration] = @regimeId
            `);
        if (checkExist.recordset.length > 0) {
            const error = new Error("Ce régime est déjà associé à ce client.");
            error.status = 400; 
            throw error;
        }
        const result = await pool.request()
            .input('clientId', sql.Int, clientId)
            .input('regimeId', sql.Int, regimeId)
            .input('session', sql.Int, sessionID)
            .query(`
                INSERT INTO [dbo].[TRegimesClients] (
                    [Client], 
                    [Regime Declaration], 
                    [Session], 
                    [Date Creation]
                )
                VALUES (
                    @clientId, 
                    @regimeId, 
                    @session, 
                    GETDATE()
                )
            `);
        
        return result.rowsAffected[0] > 0;

    } catch (error) {
        console.error("Erreur lors de l'association du régime:", error.message);
        throw error; //
    }
}
module.exports = {
    getAllClients,
    getClientById,
    createClient,
    updateClient,
    deleteClient,
    assignRegime
};