const folderService = require('../services/folderService');

const folderController = {
    /**
     * Récupère la liste de tous les dossiers
     */
    getAll: async (req, res) => {
        try {
            const dossiers = await folderService.getAllFolders();

            if (!dossiers || dossiers.length === 0) {
                return res.status(200).json({
                    success: true,
                    message: "Aucun dossier n'a été trouvé.",
                    total: 0,
                    data: []
                });
            } else {
                return res.status(200).json({
                    success: true,
                    total: dossiers.length,
                    message: `${dossiers.length} dossier(s) récupéré(s) avec succès.`,
                    data: dossiers
                });
            }
        } catch (error) {
            console.error("Erreur folderController.getAll:", error);
            res.status(500).json({
                success: false,
                message: "Une erreur est survenue lors de la récupération des dossiers.",
                error: error.message,
                data: []
            });
        }
    },

    getById: async (req, res) => {
        try {
            const folderId = req.params.id;
            const dossier = await folderService.getFolderById(folderId);

            if (!dossier) {
                return res.status(404).json({
                    success: false,
                    message: "Le dossier demandé n'existe pas.",
                    data: null
                });
            }

            return res.status(200).json({
                success: true,
                message: "Dossier trouvé avec succès.",
                data: dossier
            });
        } catch (error) {
            console.error("Erreur folderController.getById:", error);
            res.status(500).json({
                success: false,
                message: "Erreur lors de la recherche du dossier.",
                error: error.message,
                data: null
            });
        }
    },

    create: async (req, res) => {
        try {
            if (!req.user || !req.user.userId) {
                return res.status(401).json({
                    success: false,
                    message: "Utilisateur non identifié. Session manquante."
                });
            }
            const currentUserId = req.user.userId;
            const newFolder = await folderService.createFolder(req.body, currentUserId);

            res.status(201).json({
                success: true,
                message: "Dossier créé avec succès.",
                data: newFolder
            });
        } catch (error) {
            console.error("Erreur contrôleur creation dossier:", error.message);
            res.status(500).json({
                success: false,
                message: "Erreur lors de la création du dossier.",
                error: error.message
            });
        }
    },

    update: async (req, res) => {
        try {
            const folderId = req.params.id;
            if (!req.user || !req.user.userId) {
                return res.status(401).json({
                    success: false,
                    message: "Utilisateur non identifié."
                });
            }
            const updatedFolder = await folderService.updateFolder(folderId, req.body);

            res.status(200).json({
                success: true,
                message: "Dossier mis à jour avec succès.",
                data: updatedFolder
            });
        } catch (error) {
            console.error("Erreur folderController.update:", error);
            res.status(500).json({
                success: false,
                message: "Erreur lors de la mise à jour du dossier.",
                error: error.message
            });
        }
    },

    getTypes: async (req, res) => {
        try {
            const types = await folderService.getFolderTypes();
            res.status(200).json({
                success: true,
                message: `${types.length} type(s) de dossier récupéré(s).`,
                data: types
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: "Erreur lors de la récupération des types de dossiers.",
                error: error.message
            });
        }
    },

    getByClientId: async (req, res) => {
        try {
            const clientId = req.params.id;
            const dossiers = await folderService.getFoldersByClientId(clientId);

            return res.status(200).json({
                success: true,
                total: dossiers.length,
                message: `${dossiers.length} dossier(s) trouvé(s) pour ce client.`,
                data: dossiers
            });
        } catch (error) {
            console.error("Erreur folderController.getByClientId:", error);
            res.status(500).json({
                success: false,
                message: "Erreur lors de la récupération des dossiers du client.",
                error: error.message,
                data: []
            });
        }
    },

    importColisages: async (req, res) => {
        try {
            const folderId = req.params.id;
            const { colisages } = req.body; // Récupère le tableau envoyé par le front

            if (!colisages || !Array.isArray(colisages) || colisages.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Aucune donnée de colisage valide fournie."
                });
            }

            // Appel au service pour l'insertion en base de données
            const result = await folderService.importColisages(folderId, colisages);

            return res.status(200).json({
                success: true,
                message: "Importation des colisages réussie.",
                data: result
            });
        } catch (error) {
            console.error("Erreur folderController.importColisages:", error);
            res.status(500).json({
                success: false,
                message: "Une erreur est survenue lors de l'importation.",
                error: error.message
            });
        }
    },
    /**
     * Récupère les colisages d'un dossier
     */
    getColisages: async (req, res) => {
        try {
            const folderId = req.params.id;

            if (!folderId) {
                return res.status(400).json({
                    success: false,
                    message: "L'ID du dossier est requis."
                });
            }

            const colisages = await folderService.getColisagesByFolderId(folderId);

            return res.status(200).json({
                success: true,
                total: colisages.length,
                data: colisages
            });
        } catch (error) {
            console.error("Erreur folderController.getColisages:", error);
            res.status(500).json({
                success: false,
                message: "Erreur lors de la récupération des colisages.",
                error: error.message
            });
        }
    },

    generateNoteDetail: async (req, res) => {
        const { id } = req.params;
        const { dateDeclaration } = req.body;

        if (!dateDeclaration) {
            return res.status(400).json({ message: "La date de déclaration est requise." });
        }

        try {
            const result = await folderService.createNoteDetail(id, dateDeclaration);
            res.status(200).json(result);
        } catch (error) {
            console.error("Erreur procédure stockée:", error.message);
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }
};

module.exports = folderController;