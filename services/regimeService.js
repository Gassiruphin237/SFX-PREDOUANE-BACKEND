const { connectDB, sql } = require('../config/db');

async function getAllRegimes() {
    try {
        const pool = await connectDB(); // Utilisation de la fonction importée
        const result = await pool.request().query(`
            SELECT 
                [ID_Regime_Declaration] as id,
                [ID_Regime_Douanier] as idDouanier,
                [Libelle_Regime_Douanier] as libelleDouanier,
                [Libelle_Regime_Declaration] as label,
                [Ratio_DC] as ratioDC,
                [Ratio_TR] as ratioTR
            FROM [dbo].[VRegimesDeclarations]
            ORDER BY [Libelle_Regime_Declaration] ASC
        `);
        return result.recordset;
    } catch (error) {
        console.error("Erreur service getAllRegimes:", error.message);
        throw error;
    }
}

async function getRegimesByClientId(clientId){
    try {
        // CORRECTION : On utilise connectDB() au lieu de sql.connect()
        const pool = await connectDB(); 
        const result = await pool.request()
            .input('clientId', sql.Int, clientId) 
            .query('SELECT * FROM SFX_PreDouane4.dbo.VRegimesClients WHERE ID_Client = @clientId');
            console.log(result.recordset)
        
        return result.recordset;
    } catch (error) {
        console.error("Erreur service getRegimesByClientId:", error.message);
        throw error;
    }
}
async function getAllRegimesClients() {
    try {
        const pool = await connectDB(); 
        const result = await pool.request()
            .query(`
                SELECT 
                    ID_Regime_Client,
                    ID_Client,
                    Nom_Client,
                    ID_Regime_Declaration,
                    ID_Regime_Douanier,
                    Libelle_Regime_Douanier,
                    Libelle_Regime_Declaration,
                    Ratio_DC,
                    Ratio_TR,
                    Date_Creation,
                    Nom_Creation
                FROM [SFX_PreDouane4].[dbo].[VRegimesClients]
                ORDER BY Nom_Client ASC, Libelle_Regime_Declaration ASC
            `);
        
        return result.recordset;
    } catch (error) {
        console.error("Erreur service getAllRegimesClients:", error.message);
        throw error;
    }
}

async function deleteRegimeClient(id) {
    try {
        const pool = await connectDB();
        const result = await pool.request()
            .input('id', sql.Int, id)
            .query('DELETE FROM [dbo].[TRegimesClients] WHERE [ID Regime Client] = @id');
        
        return result.rowsAffected[0] > 0;
    } catch (error) {
        console.error("Erreur SQL:", error.message);
        throw error;
    }
}
module.exports = {
    getAllRegimes,
    getRegimesByClientId,
    deleteRegimeClient,
    getAllRegimesClients
};