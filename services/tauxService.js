const { connectDB, sql } = require('../config/db');

const tauxService = {
    /**
     * Récupère les taux associés à une conversion via la table TTauxChange
     */
    getTauxByConversion: async (conversionId) => {
        try {
            const pool = await connectDB();
            const result = await pool.request()
                .input('conversionId', sql.Int, conversionId)
                .query(`
                SELECT 
                    [ID_Taux_Change] AS id,
                    [ID_Convertion],
                    [Devise] AS deviseCode,    -- Contient le nom de la devise
                    [Taux_Change] AS valeurTaux, -- Contient la valeur numérique
                    [Date_Creation]
                FROM [dbo].[VTauxChange]
                WHERE [ID_Convertion] = @conversionId
                ORDER BY [Date_Creation] DESC
            `);
            return result.recordset;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Ajout d'un taux (en utilisant les bons noms de colonnes)
     */
    addTaux: async (data) => {
        const pool = await connectDB();

        // Debug : Vérifie ce qui arrive réellement dans le service
        console.log("Données reçues dans le service addTaux:", data);

        const valeurTaux = typeof data.valeur === 'string'
            ? parseFloat(data.valeur.replace(',', '.'))
            : data.valeur;

        // Utilisons une sécurité : si data.devise est vide, on essaie data.deviseId
        const idDevise = data.devise || data.deviseId;

        if (!idDevise) {
            throw new Error("L'identifiant de la devise est manquant (NULL)");
        }

        try {
            const result = await pool.request()
                .input('idConv', sql.Int, data.conversionId)
                .input('devise', sql.Int, idDevise) // Assure-toi que c'est bien l'ID (INT)
                .input('taux', sql.Decimal(18, 4), valeurTaux)
                .input('session', sql.Int, data.session || 0)
                .query(`
                INSERT INTO [dbo].[TTauxChange] 
                    ([Convertion], [Devise], [Taux Change], [Session], [Date Creation])
                VALUES 
                    (@idConv, @devise, @taux, @session, GETDATE());
                
                SELECT SCOPE_IDENTITY() AS id;
            `);
            return result.recordset[0];
        } catch (error) {
            console.error("Erreur SQL détaillée:", error.message);
            throw error;
        }
    },
    /**
     * Récupère la liste des devises pour le menu déroulant
     */
    getDevises: async () => {
        try {
            const pool = await connectDB();
            const result = await pool.request()
                .query(`
                    SELECT 
                        [ID Devise] AS id, 
                        [Code Devise] AS code, 
                        [Libelle Devise] AS libelle 
                    FROM [dbo].[TDevises]
                    WHERE [Devise Inactive] = 0 OR [Devise Inactive] IS NULL
                    ORDER BY [Code Devise] ASC
                `);
            return result.recordset;
        } catch (error) {
            console.error("Erreur SQL getDevises:", error.message);
            throw error;
        }
    },

    checkRateExistence: async (date) => {
    try {
        const pool = await connectDB();
        const result = await pool.request()
            .input('dateRef', sql.Date, date)
            .query(`
                SELECT COUNT(*) as count 
                FROM [dbo].[TTauxChange] A
                INNER JOIN [dbo].[TConvertions] B ON A.[Convertion] = B.[ID Convertion]
                WHERE CAST(B.[Date Convertion] AS DATE) = @dateRef
            `);

        const count = result.recordset[0].count;

        return {
            exists: count > 0,
            count: count
        };
    } catch (err) {
        console.error("Erreur SQL lors du check taux:", err.message);
        throw new Error("Erreur base de données lors de la vérification du taux");
    }
}
};

module.exports = tauxService;