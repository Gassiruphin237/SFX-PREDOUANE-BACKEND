const sql = require('mssql/msnodesqlv8');
const authService = require('../services/authService');

/**
 * POST /api/login
 */
async function login(req, res) {
    const { nomUtilisateur, codeUtilisateur } = req.body;

    try {
        const authData = await authService.login(nomUtilisateur, codeUtilisateur);
        res.status(200).json({
            message: "Authentification réussie",
            token: authData.token, 
            user: authData.user
        });
    } catch (error) {
        res.status(401).json({ message: error.message });
        console.log(error)
    }
}

const logout = async (req, res) => {
    try {
        const { userId, sessionId } = req.user;

        if (!userId || !sessionId) {
            return res.status(400).json({ 
                message: "Informations de session manquantes dans le token." 
            });
        }

        await authService.logout(userId, sessionId);

        res.status(200).json({ 
            success: true, 
            message: "Déconnexion réussie. Session SQL clôturée." 
        });
    } catch (error) {
        res.status(500).json({ 
            message: "Erreur lors de la déconnexion", 
            error: error.message 
        });
    }
};
async function getProfile(req, res) {
    try {
        const userId = req.user.userId; 
        
        const userData = await   authService.getMe(userId);

        if (!userData) {
            return res.status(404).json({ message: "Utilisateur non trouvé." });
        }

        res.status(200).json({
            status: "success",
            data: {
                ...userData,
                sessionId: req.user.sessionId 
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}
module.exports = {
    login,
    getProfile,
    logout
};