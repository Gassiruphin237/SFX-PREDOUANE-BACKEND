const { connectDB, sql } = require('../config/db');

/**
 * Récupère tous les dossiers via la Vue VDossiers
 */
async function getAllFolders() {
    const pool = await connectDB();
    const result = await pool.request()
        .query('SELECT TOP (1000) * FROM [dbo].[VDossiers] ORDER BY [Date_Creation] DESC');
    return result.recordset;
}

/**
 * Récupère un dossier spécifique par son ID
 */
async function getFolderById(id) {
    const pool = await connectDB();
    const result = await pool.request()
        .input('id', sql.Int, id)
        .query('SELECT * FROM [dbo].[VDossiers] WHERE [ID_Dossier] = @id');
    return result.recordset[0];
}

/**
 * Récupère tous les dossiers associés à un client spécifique
 */
async function getFoldersByClientId(clientId) {
    try {
        const pool = await connectDB();
        const result = await pool.request()
            .input('clientId', sql.Int, clientId)
            .query(`
                SELECT * FROM [dbo].[VDossiers]
                WHERE [ID_Client] = @clientId
                ORDER BY [Date_Creation] DESC
            `);
        return result.recordset;
    } catch (error) {
        console.error("Erreur service getFoldersByClientId:", error);
        throw error;
    }
}

/**
 * Crée un nouveau dossier dans la table physique TDossiers
 */
async function createFolder(data, userId) {
    const pool = await connectDB();
    const sessionID = parseInt(userId);

    try {
        const insertResult = await pool.request()
            .input('branche', sql.Int, data.branche || 0)
            .input('typeDossier', sql.Int, data.typeDossier)
            .input('client', sql.Int, data.client)
            .input('description', sql.NVarChar, data.description)
            .input('noOT', sql.NVarChar, data.noOT)
            .input('noDossier', sql.NVarChar, data.noDossier)
            .input('nbrePaquetage', sql.Int, data.nbrePaquetage || 0)
            .input('poidsBrut', sql.Decimal(18, 2), data.poidsBrut || 0)
            .input('poidsNet', sql.Decimal(18, 2), data.poidsNet || 0)
            .input('volume', sql.Decimal(18, 3), data.volume || 0)
            .input('responsable', sql.Int, data.responsableId || sessionID)
            .input('statut', sql.Int, 0)
            .input('session', sql.Int, sessionID)
            .query(`
                INSERT INTO [dbo].[TDossiers] (
                    [Branche], [Type Dossier], [Client], [Description Dossier], 
                    [No OT], [No Dossier], [Nbre Paquetage Pesee], 
                    [Poids Brut Pesee], [Poids Net Pesee], [Volume Pesee], 
                    [Responsable Dossier], [Statut Dossier], [Session], [Date Creation]
                )
                VALUES (
                    @branche, @typeDossier, @client, @description, 
                    @noOT, @noDossier, @nbrePaquetage, 
                    @poidsBrut, @poidsNet, @volume, 
                    @responsable, @statut, @session, GETDATE()
                );
                SELECT SCOPE_IDENTITY() AS id;
            `);

        const newId = insertResult.recordset[0].id;
        return await getFolderById(newId);
    } catch (error) {
        console.error("Erreur SQL createFolder:", error.message);
        throw error;
    }
}

/**
 * Récupérer les types de dossiers
 */
async function getFolderTypes() {
    const pool = await connectDB();
    try {
        const result = await pool.request()
            .query(`
                SELECT [ID_Type_Dossier], [Libelle_Type_Dossier], [ID_Sens_Trafic], 
                       [Libelle_Sens_Trafic], [ID_Mode_Transport], [Libelle_Mode_Transport]
                FROM [dbo].[VTypesDossiers]
                ORDER BY [Libelle_Type_Dossier] ASC
            `);
        return result.recordset;
    } catch (error) {
        console.error("Erreur SQL getFolderTypes:", error);
        throw error;
    }
}

/**
 * Met à jour un dossier existant
 */
async function updateFolder(id, data) {
    try {
        const pool = await connectDB();
        await pool.request()
            .input('id', sql.Int, id)
            .input('idClient', sql.Int, data.client)
            .input('idType', sql.Int, data.typeDossier)
            .input('noDossier', sql.NVarChar, data.noDossier)
            .input('noOT', sql.NVarChar, data.noOT)
            .input('description', sql.NVarChar, data.description)
            .input('paquetage', sql.Int, data.nbrePaquetage || 0)
            .input('pBrut', sql.Decimal(18, 2), data.poidsBrut || 0)
            .input('pNet', sql.Decimal(18, 2), data.poidsNet || 0)
            .input('volume', sql.Decimal(18, 3), data.volume || 0)
            .query(`
                UPDATE [dbo].[TDossiers] 
                SET [Client] = @idClient, [Type Dossier] = @idType, [No Dossier] = @noDossier,
                    [No OT] = @noOT, [Description Dossier] = @description,
                    [Nbre Paquetage Pesee] = @paquetage, [Poids Brut Pesee] = @pBrut,
                    [Poids Net Pesee] = @pNet, [Volume Pesee] = @volume
                WHERE [ID Dossier] = @id
            `);

        return await getFolderById(id);
    } catch (error) {
        console.error("Erreur folderService.updateFolder:", error.message);
        throw error;
    }
}

/**
 * Importe les colisages en exécutant la procédure stockée pSP_AjouterColisageDossier
 */
async function importColisages(folderId, colisageData) {
    const pool = await connectDB();
    const results = { success: 0, errors: [] };
    const cleanFolderId = parseInt(folderId);

    for (const item of colisageData) {
        try {
            const request = new sql.Request(pool);
            
            // On utilise "Upload_Key" car c'est ce que ton erreur SQL réclame
            request.input('Id_Dossier', sql.Int, cleanFolderId);
            request.input('Upload_Key', sql.NVarChar(50), item.uploadKey || ''); 
            request.input('HS_Code', sql.NVarChar(50), String(item.hsCode || '0'));
            request.input('Descr', sql.NVarChar(1000), item.description || '');
            request.input('Command_No', sql.NVarChar(50), item.numCommande || '');
            request.input('Supplier_Name', sql.NVarChar(200), item.fournisseur || '');
            request.input('Invoice_No', sql.NVarChar(50), item.numFacture || item.numCommande || '');
            request.input('Item_No', sql.NVarChar(50), item.itemNo || '');
            request.input('Currency', sql.NVarChar(5), item.devise || 'EUR');
            request.input('Qty', sql.Numeric(24, 6), item.quantite || 0);
            request.input('Unit_Prize', sql.Numeric(24, 6), item.prixUnitaire || 0); 
            request.input('Gross_Weight', sql.Numeric(24, 6), item.poids || 0);
            request.input('Net_Weight', sql.Numeric(24, 6), item.poidsNet || 0);
            request.input('Volume', sql.Numeric(24, 6), item.volume || 0);
            request.input('Country_Origin', sql.NVarChar(5), item.origine || '');
            request.input('Regime_Code', sql.NVarChar(10), item.regime || '');
            request.input('Regime_Ratio', sql.Numeric(24, 6), item.ratio || 0);
            request.input('Customer_Grouping', sql.NVarChar(200), item.groupement || '');
            request.input('Session', sql.Int, 0);

            await request.execute('pSP_AjouterColisageDossier');
            results.success++;
        } catch (err) {
            console.error(`Erreur sur commande ${item.numCommande}:`, err.message);
            results.errors.push({ commande: item.numCommande, error: err.message });
        }
    }

    if (results.success === 0 && results.errors.length > 0) {
        throw new Error(results.errors[0].error);
    }
    return results;
}

/**
 * Récupère les colisages d'un dossier
 */
async function getColisagesByFolderId(folderId) {
    const pool = await connectDB();
    const result = await pool.request()
        .input('folderId', sql.Int, folderId)
        .query('SELECT * FROM [dbo].[VColisageDossiers] WHERE [ID_Dossier] = @folderId');
    return result.recordset;
}

async function createNoteDetail(idDossier, dateDeclaration){
    try {
        const pool = await connectDB();
    const result = await pool.request()
            .input('Id_Dossier', sql.Int, idDossier)
            .input('DateDeclaration', sql.DateTime, new Date(dateDeclaration))
            .execute('pSP_CreerNoteDetail');

        return {
            success: true,
            message: "Note de détails générée avec succès",
            data: result.recordset
        };
    } catch (err) {
        throw new Error(err.message);
    }
};


module.exports = {
    getAllFolders,
    getFolderById,
    getFoldersByClientId,
    createFolder,
    getFolderTypes,
    updateFolder,
    importColisages,
    getColisagesByFolderId,
    createNoteDetail
};