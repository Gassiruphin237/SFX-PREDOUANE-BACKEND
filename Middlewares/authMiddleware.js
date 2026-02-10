const jwt = require('jsonwebtoken');
const SECRET_KEY = 'mysecretjwt'; 

function verifyToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; 

    if (!token) {
        return res.status(401).json({ message: "Accès refusé. Token manquant." });
    }

    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        req.user = decoded; 

        
        next(); 
    } catch (error) { 
        console.error("Erreur de vérification du token :", error.message);
        return res.status(403).json({ message: "Token invalide ou expiré." });
    }
}

module.exports = { verifyToken };