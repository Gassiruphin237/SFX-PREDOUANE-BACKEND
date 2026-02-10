const tauxService = require('../services/tauxService');

const tauxController = {
    getTauxByConversion: async (req, res) => {
        try {
            const { id } = req.params;
            const conversionId = parseInt(id, 10);

            if (isNaN(conversionId)) {
                return res.status(400).json({ message: "ID invalide" });
            }

            const data = await tauxService.getTauxByConversion(conversionId);

            // Renvoi direct du tableau pour le frontend React
            res.status(200).json(data);
        } catch (error) {
            res.status(500).json({
                success: false,
                message: "Erreur lors de la récupération via la Vue",
                error: error.message
            });
        }
    },

    // Créer un nouveau taux
    create: async (req, res) => {
        try {
            const { conversionId, devise, valeur } = req.body;

            // Validation des champs obligatoires
            if (!conversionId || !devise || !valeur) {
                return res.status(400).json({
                    success: false,
                    message: "Données manquantes : conversionId, devise et valeur sont requis."
                });
            }

            const newTaux = await tauxService.addTaux({ conversionId, devise, valeur });

            res.status(201).json({
                success: true,
                message: "Taux de change ajouté avec succès",
                data: newTaux
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: "Erreur lors de la création du taux",
                error: error.message
            });
        }
    },

    /**
     * Récupère toutes les devises actives
     */
    getDevises: async (req, res) => {
        try {
            const data = await tauxService.getDevises();
            res.status(200).json({
                success: true,
                data: data
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: "Erreur lors de la récupération des devises",
                error: error.message
            });
        }
    },

    // Supprimer un taux (Optionnel mais recommandé pour ton bouton poubelle)
    delete: async (req, res) => {
        try {
            const { id } = req.params;

            if (!id || isNaN(id)) {
                return res.status(400).json({ success: false, message: "ID de taux invalide" });
            }

            await tauxService.deleteTaux(id);

            res.status(200).json({
                success: true,
                message: "Taux supprimé avec succès"
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: "Erreur lors de la suppression",
                error: error.message
            });
        }
    },
    checkTauxByDate: async (req, res) => {
        const { date } = req.params;

        if (!date) {
            return res.status(400).json({ message: "La date est manquante" });
        }

        try {
            const check = await tauxService.checkRateExistence(date);

            // On renvoie exactement ce que ton frontend attend
            res.status(200).json({
                exists: check.exists,
                message: check.exists ? "Taux disponibles" : "Aucun taux pour cette date",
                data: { total: check.count }
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
};

module.exports = tauxController;