const clientService = require('../services/clientService');

const clientController = {
    getAll: async (req, res) => {
        try {
            const result = await clientService.getAllClients();
            const clients = result.recordset || [];

            if (clients.length === 0) {
                return res.status(200).json({
                    success: true,
                    message: "Aucun client n'a été trouvé.",
                    data: []
                });
            }
            else {
                return res.status(200).json({
                    success: true,
                    total: clients.length,
                    message: `${clients.length} client(s) récupéré(s) avec succès.`,
                    data: clients

                });

            }

        } catch (error) {
            console.error("Erreur getAllClients:", error);
            res.status(500).json({
                success: false,
                message: "Une erreur est survenue lors de la récupération des clients.",
                error: error.message,
                data: []
            });
        }
    },

    getById: async (req, res) => {
        try {
            const client = await clientService.getClientById(req.params.id);

            if (!client) {
                return res.status(404).json({
                    success: false,
                    message: "Le client demandé n'existe pas.",
                    data: null
                });
            }

            res.json({
                success: true,
                message: "Client trouvé.",
                data: client
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: "Erreur lors de la recherche du client.",
                data: null
            });
        }
    },
    create: async (req, res) => {
        try {
            console.log("Utilisateur connecté (req.user) :", req.user);

            // Correction de la condition : on cherche 'userId'
            if (!req.user || !req.user.userId) {
                return res.status(401).json({
                    success: false,
                    message: "Utilisateur non identifié. Session manquante."
                });
            }

            // On extrait l'ID correct depuis le token
            const currentUserId = req.user.userId;

            // On passe cet ID au service
            const newClient = await clientService.createClient(req.body, currentUserId);

            res.status(201).json({
                success: true,
                message: "Client créé avec succès",
                data: newClient
            });
        } catch (error) {
            console.error("Erreur contrôleur creation:", error.message);
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    },

    update: async (req, res) => {
        try {
            const success = await clientService.updateClient(req.params.id, req.body);
            if (success) res.json({ message: "Client mis à jour" });
            else res.status(404).json({ message: "Client non trouvé" });
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },

    delete: async (req, res) => {
        try {
            const success = await clientService.deleteClient(req.params.id);
            if (success) res.json({ message: "Client supprimé" });
            else res.status(404).json({ message: "Client non trouvé" });
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },
    assignRegime: async (req, res) => {
        try {
            const { clientId, regimeId } = req.body;
            const currentUserId = req.user.userId;

            if (clientId === undefined || regimeId === undefined) {
                return res.status(400).json({
                    success: false,
                    message: "Le client et le régime sont obligatoires."
                });
            }

            const success = await clientService.assignRegime(clientId, regimeId, currentUserId);

            if (success) {
                res.status(201).json({
                    success: true,
                    message: "Régime associé au client avec succès."
                });
            }
        } catch (error) {
            console.error("Erreur contrôleur association régime:", error.message);
            res.status(500).json({
                success: false,
                message: "Erreur lors de l'association.",
                error: error.message
            });
        }
    }
};



module.exports = clientController;