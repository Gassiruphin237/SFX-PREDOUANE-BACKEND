const { connectDB, sql } = require('../config/db');

/**
 * Récupère tous les utilisateurs depuis la vue VUtilisateurs.
 * @returns {Promise<Array>} 
 */
async function getAllUsers() {
    let pool;
    try {
        pool = await connectDB();
        const request = pool.request();
        const result = await request.query('SELECT * FROM [dbo].[VUtilisateurs]');
        return result.recordset;
    } catch (error) {
        console.error("Erreur dans userService.getAllUsers:", error);
        throw new Error("Impossible de récupérer les utilisateurs.");
    } finally {
    }
}

/**
 * Récupère un utilisateur par son ID.
 * @param {number} id L'ID de l'utilisateur.
 * @returns {Promise<Object>} L'objet utilisateur.
 */
async function getUserById(id) {
    let pool;
    try {
        pool = await connectDB();
        const request = pool.request();
        
        request.input('idUtilisateur', sql.Int, id);
        
        const result = await request.query('SELECT * FROM [dbo].[VUtilisateurs] WHERE [ID_Utilisateur] = @idUtilisateur');
        
        return result.recordset[0]; 
    } catch (error) {
        console.error(`Erreur dans userService.getUserById pour ID ${id}:`, error);
        throw new Error(`Impossible de récupérer l'utilisateur avec l'ID ${id}.`);
    }
}

/* ... imports existants ... */

/**
 * Crée un nouvel utilisateur dans TUtilisateurs.
 * @param {Object} userData Données de l'utilisateur (code, nom, entite, session).
 * @returns {Promise<Object>} L'ID de l'utilisateur créé.
 */
async function createUser(userData) {
    let pool;
    try {
        pool = await connectDB();
        const request = pool.request();

        // Mapping des paramètres SQL
        request.input('CodeUtilisateur', sql.NVarChar(10), userData.codeUtilisateur);
        request.input('NomUtilisateur', sql.NVarChar(200), userData.nomUtilisateur);
        request.input('Entite', sql.Int, userData.entite);
        request.input('Session', sql.Int, userData.session); 

        // Requête INSERT avec OUTPUT pour récupérer l'ID généré
        const query = `
            INSERT INTO [dbo].[TUtilisateurs] 
            ([Code Utilisateur], [Nom Utilisateur], [Entite], [Session], [Date Creation])
            OUTPUT INSERTED.[ID Utilisateur]
            VALUES 
            (@CodeUtilisateur, @NomUtilisateur, @Entite, @Session, SYSDATETIME());
        `;

        const result = await request.query(query);
        
        // Extraction de l'ID (Attention au nom exact de la colonne avec espace)
        const newId = result.recordset[0]['ID Utilisateur'];

        return { 
            id: newId,
            codeUtilisateur: userData.codeUtilisateur,
            nomUtilisateur: userData.nomUtilisateur,
            entite: userData.entite,
            dateCreation: new Date()
        };

    } catch (error) {
        // Gestion des erreurs SQL spécifiques
        if (error.number === 2627 || error.number === 2601) {
             throw new Error("Violation d'unicité : Le Code ou le Nom Utilisateur existe déjà.");
        }
        if (error.number === 547) {
             throw new Error("Erreur de relation : L'Entité ou la Session spécifiée n'existe pas.");
        }

        console.error("Erreur technique dans userService.createUser:", error.message);
        throw new Error("Impossible de procéder à la création de l'utilisateur.");
    }
}
module.exports = {
    getAllUsers,
    getUserById,
    createUser
};