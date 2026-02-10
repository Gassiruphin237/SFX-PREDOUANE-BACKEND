const regimeService = require('../services/regimeService');

const regimeController = {
    getAll: async (req, res) => {
        try {
            const regimes = await regimeService.getAllRegimes();

            if (!regimes || regimes.length === 0) {
                return res.status(200).json({
                    success: true,
                    message: "Aucun régime trouvé",
                    data: []
                });
            }

            res.status(200).json({
                success: true,
                count: regimes.length,
                data: regimes
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: "Erreur lors de la récupération des régimes",
                error: error.message
            });
        }
    },

    getByClientId: async (req, res) => {
        try {
            const { clientId } = req.params; 
            const regimes = await regimeService.getRegimesByClientId(clientId);

            res.status(200).json({
                success: true,
                count: regimes.length,
                data: regimes
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: `Erreur lors de la récupération des régimes du client ${req.params.clientId}`,
                error: error.message
            });
        }
    },
    getAllRegimes: async (req, res) => {
    try {
        const regimes = await regimeService.getAllRegimesClients();

        res.status(200).json({
            success: true,
            count: regimes.length,
            data: regimes
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Erreur lors de la récupération de la liste globale des régimes",
            error: error.message
        });
    }
},
    deleteRegimeByClient: async (req, res) => {
        try {
            const { id } = req.params; 
            const deleted = await regimeService.deleteRegimeClient(id);

            if (!deleted) {
                return res.status(404).json({
                    success: false,
                    message: "Le régime client n'existe pas ou a déjà été supprimé."
                });
            }

            res.status(200).json({
                success: true,
                message: "Le régime a été détaché du client avec succès."
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: "Erreur lors de la suppression du régime client",
                error: error.message
            });
        }
    }
};


module.exports = regimeController;