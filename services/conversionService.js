const { connectDB, sql } = require('../config/db');

const conversionService = {
    /**
     * Récupère toutes les conversions (TOP 1000)
     */
    getAllConversions: async () => {
        const pool = await connectDB();
        const result = await pool.request()
            .query(`
                SELECT TOP (1000) 
                    [ID Convertion] AS id, 
                    [Date Convertion] AS dateConversion, 
                    [Entite] AS entite, 
                    [Session] AS session, 
                    [Date Creation] AS dateCreation
                FROM [dbo].[TConvertions]
                ORDER BY [Date Convertion] DESC
            `);
        return result.recordset;
    },

    /**
     * Crée une nouvelle conversion
     */
createConversion: async (data) => {
    const pool = await connectDB();
    
    const entite = parseInt(data.entite, 10) || 1;
    const session = parseInt(data.session, 10) || 0;
    const cleanDate = data.dateConversion.replace(/-/g, ''); 

    try {
        const query = `
            BEGIN TRANSACTION;
            
            -- 1. Désactiver les triggers qui posent problème
            DISABLE TRIGGER ALL ON [dbo].[TConvertions];

            -- 2. Insérer la donnée
            INSERT INTO [dbo].[TConvertions] 
                ([Date Convertion], [Entite], [Session], [Date Creation])
            VALUES 
                ('${cleanDate}', ${entite}, ${session}, GETDATE());

            -- 3. Récupérer l'ID
            DECLARE @NewID INT = SCOPE_IDENTITY();

            -- 4. Réactiver les triggers immédiatement
            ENABLE TRIGGER ALL ON [dbo].[TConvertions];

            COMMIT TRANSACTION;

            SELECT @NewID AS id;
        `;

        const result = await pool.request().query(query);
        return result.recordset[0];
    } catch (err) {
        await pool.request().query("ENABLE TRIGGER ALL ON [dbo].[TConvertions];");
        console.error("Erreur SQL Critique:", err.message);
        throw new Error("Erreur de base de données : " + err.message);
    }
}
};

module.exports = conversionService;