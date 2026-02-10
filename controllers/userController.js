const sql = require('mssql/msnodesqlv8');
const userService = require('../services/userService');

/**
 * GET /api/users
 * Récupère tous les utilisateurs.
 */
async function getUsers(req, res) {
    try {
        const users = await userService.getAllUsers();
        res.status(200).json(users);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Erreur lors de la récupération des utilisateurs.' });
    }
}

/**
 * GET /api/users/:id
 * Récupère un utilisateur par ID.
 */
async function getUser(req, res) {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
        return res.status(400).json({ message: 'L\'ID utilisateur doit être un nombre valide.' });
    }

    try {
        const user = await userService.getUserById(id);
        
        if (!user) {
            return res.status(404).json({ message: `Utilisateur avec ID ${id} non trouvé.` });
        }
        
        res.status(200).json(user);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Erreur lors de la récupération de l\'utilisateur.' });
    }
}
async function addUser(req, res) {
    try {
        const { codeUtilisateur, nomUtilisateur, entite, session } = req.body;

        // 1. Validation de base
        if (!codeUtilisateur || !nomUtilisateur || !entite || !session) {
            return res.status(400).json({ 
                status: "error",
                message: "Tous les champs sont obligatoires : codeUtilisateur, nomUtilisateur, entite, session." 
            });
        }

        // 2. Appel au service
        const newUser = await userService.createUser({ 
            codeUtilisateur, 
            nomUtilisateur, 
            entite, 
            session 
        });

        // 3. Réponse Succès
        return res.status(201).json({
            status: "success",
            message: "Utilisateur créé avec succès",
            data: newUser
        });

    } catch (error) {
        // 4. Gestion des erreurs métier (doublons, etc.)
        const statusCode = error.message.includes("existe déjà") ? 409 : 
                         error.message.includes("n'existe pas") ? 400 : 500;
        
        return res.status(statusCode).json({ 
            status: "error",
            message: error.message 
        });
    }
}

module.exports = {
    getUsers,
    getUser,
    addUser
};