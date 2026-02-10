const hsCodeService = require('../services/hsCodeService');

const hsCodeController = {

    
    // Importation massive depuis Excel
    bulkCreate: async (req, res) => {
        try {
            // Vérification de la session
            if (!req.user || !req.user.userId) {
                return res.status(401).json({
                    success: false,
                    message: "Utilisateur non identifié. Session manquante."
                });
            }

            const { codes } = req.body;
            const currentUserId = req.user.userId;

            // Vérification des données entrantes
            if (!codes || !Array.isArray(codes) || codes.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Aucune donnée valide n'a été reçue pour l'importation."
                });
            }

            // Appel au service bulk
            const result = await hsCodeService.bulkInsertHsCodes(codes, currentUserId);

            return res.status(201).json({
                success: true,
                message: `${codes.length} HS Codes importés avec succès.`,
                data: {
                    rowsAffected: result.rowsAffected
                }
            });

        } catch (error) {
            console.error("Erreur bulkCreate HS Code:", error.message);
            res.status(500).json({
                success: false,
                message: "Une erreur est survenue lors de l'importation massive.",
                error: error.message
            });
        }
    },
    // Récupérer tous les HS Codes
    getAll: async (req, res) => {
        try {
            const result = await hsCodeService.getAllHsCodes();
            const codes = result.recordset || [];

            if (codes.length === 0) {
                return res.status(200).json({
                    success: true,
                    message: "Aucun HS Code n'a été trouvé.",
                    data: []
                });
            } else {
                return res.status(200).json({
                    success: true,
                    total: codes.length,
                    message: `${codes.length} HS Code(s) récupéré(s) avec succès.`,
                    data: codes
                });
            }
        } catch (error) {
            console.error("Erreur getAllHsCodes:", error);
            res.status(500).json({
                success: false,
                message: "Une erreur est survenue lors de la récupération des HS Codes.",
                error: error.message,
                data: []
            });
        }
    },

    // Récupérer un HS Code par son ID
    getById: async (req, res) => {
        try {
            const hsCode = await hsCodeService.getHsCodeById(req.params.id);

            if (!hsCode) {
                return res.status(404).json({
                    success: false,
                    message: "Le HS Code demandé n'existe pas.",
                    data: null
                });
            }

            res.json({
                success: true,
                message: "HS Code trouvé.",
                data: hsCode
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: "Erreur lors de la recherche du HS Code.",
                data: null
            });
        }
    },

    // Créer un nouveau HS Code
    create: async (req, res) => {
        try {
            if (!req.user || !req.user.userId) {
                return res.status(401).json({
                    success: false,
                    message: "Utilisateur non identifié. Session manquante."
                });
            }

            const currentUserId = req.user.userId;
            // On passe les données (HS_Code, Libelle_HS_Code, etc.) et l'ID du créateur
            const newHsCode = await hsCodeService.createHsCode(req.body, currentUserId);

            res.status(201).json({
                success: true,
                message: "HS Code créé avec succès",
                data: newHsCode
            });
        } catch (error) {
            console.error("Erreur contrôleur creation HS Code:", error.message);
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    },

    // Mettre à jour un HS Code
    update: async (req, res) => {
        try {
            const success = await hsCodeService.updateHsCode(req.params.id, req.body);
            if (success) {
                res.json({ 
                    success: true,
                    message: "HS Code mis à jour avec succès" 
                });
            } else {
                res.status(404).json({ 
                    success: false,
                    message: "HS Code non trouvé" 
                });
            }
        } catch (error) {
            res.status(500).json({ 
                success: false,
                message: error.message 
            });
        }
    },

    // Supprimer un HS Code
    delete: async (req, res) => {
        try {
            const success = await hsCodeService.deleteHsCode(req.params.id);
            if (success) {
                res.json({ 
                    success: true,
                    message: "HS Code supprimé avec succès" 
                });
            } else {
                res.status(404).json({ 
                    success: false,
                    message: "HS Code non trouvé" 
                });
            }
        } catch (error) {
            res.status(500).json({ 
                success: false,
                message: error.message 
            });
        }
    }
};

module.exports = hsCodeController;