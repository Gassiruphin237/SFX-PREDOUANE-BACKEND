const conversionService = require('../services/conversionService');

const conversionController = {
    /**
     * GET /api/conversions
     */
    getConversions: async (req, res) => {
        try {
            const data = await conversionService.getAllConversions();
            res.status(200).json({
                success: true,
                data: data
            });
        } catch (error) {
            console.error("Erreur getConversions:", error);
            res.status(500).json({
                success: false,
                message: "Erreur lors de la récupération des conversions",
                error: error.message
            });
        }
    },

    /**
     * POST /api/conversions
     */
  addConversion: async (req, res) => {
    try {
        const { dateConversion } = req.body;
        
        if (!dateConversion) {
            return res.status(400).json({ success: false, message: "Date manquante" });
        }

        // On appelle le service avec des valeurs par défaut sécurisées
        const newEntry = await conversionService.createConversion({ 
            dateConversion,
            entite: 1,
            session: 0
        });
        
        res.status(201).json({ success: true, data: newEntry });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: "Erreur lors de la création", 
            error: error.message 
        });
    }
}
};

module.exports = conversionController;