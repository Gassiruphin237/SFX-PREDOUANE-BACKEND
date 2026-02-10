const { connectDB, sql } = require('../config/db');
const jwt = require('jsonwebtoken');
const SECRET_KEY = 'mysecretjwt'; 

async function login(nomUtilisateur, codeUtilisateur) {
    let pool;
    try {
        pool = await connectDB();
        
        const userRequest = pool.request();
        userRequest.input('nom', sql.NVarChar, nomUtilisateur);
        userRequest.input('code', sql.NVarChar, codeUtilisateur);
        
        const userResult = await userRequest.query(`
            SELECT [ID Utilisateur], [Entite] 
            FROM [dbo].[TUtilisateurs] 
            WHERE [Nom Utilisateur] = @nom AND [Code Utilisateur] = @code
        `);

        if (userResult.recordset.length === 0) {
            throw new Error("Nom d'utilisateur ou code incorrect.");
        }

        const user = userResult.recordset[0];
        const userId = user['ID Utilisateur']; 
        const entite = user['Entite'];

        const sessionRequest = pool.request();
        sessionRequest.input('userId', sql.Int, userId);
        
        const sessionResult = await sessionRequest.query(`
            INSERT INTO [dbo].[TSessions] ([Utilisateur], [Debut Session])
            OUTPUT INSERTED.[ID Session]
            VALUES (@userId, SYSDATETIME());
        `);

        const sessionId = sessionResult.recordset[0]['ID Session'];

        const updateRequest = pool.request();
        updateRequest.input('sessId', sql.Int, sessionId);
        updateRequest.input('uId', sql.Int, userId);
        await updateRequest.query(`UPDATE [dbo].[TUtilisateurs] SET [Session] = @sessId WHERE [ID Utilisateur] = @uId`);

        const token = jwt.sign(
            { userId, sessionId, entite },
            SECRET_KEY,
            { expiresIn: '8h' }
        );

        return { token, userId, sessionId, nomUtilisateur };
    } catch (error) {
        throw error;
    }
}

async function logout(userId, sessionId) {
    let pool;
    try {
        pool = await connectDB();
        const sessionRequest = pool.request();
        sessionRequest.input('sessId', sql.Int, sessionId);
        await sessionRequest.query(`
            UPDATE [dbo].[TSessions] 
            SET [Fin Session] = SYSDATETIME() 
            WHERE [ID Session] = @sessId
        `);

        const userRequest = pool.request();
        userRequest.input('uId', sql.Int, userId);
        await userRequest.query(`
            UPDATE [dbo].[TUtilisateurs] 
            SET [Session] = NULL 
            WHERE [ID Utilisateur] = @uId
        `);

        return { success: true, message: "Déconnexion réussie" };
    } catch (error) {
        console.error("Erreur lors de la déconnexion:", error);
        throw error;
    }
}

async function getMe(userId) {
    let pool;
    try {
        pool = await connectDB();
        const request = pool.request();
        request.input('id', sql.Int, userId);

        const result = await request.query(`
            SELECT [ID_Utilisateur], [Nom_Utilisateur], [Date_Creation], [Nom_Creation]
            FROM [dbo].[VUtilisateurs]
            WHERE [ID_Utilisateur] = @id
        `);

        return result.recordset[0];
    } catch (error) {
        throw error;
    }
}

async function logout(userId, sessionId) {
    let pool;
    try {
        pool = await connectDB();
        const transaction = new sql.Transaction(pool);
        
        await transaction.begin();
        try {
            const sessionReq = new sql.Request(transaction);
            sessionReq.input('sessId', sql.Int, sessionId);
            await sessionReq.query(`
                UPDATE [dbo].[TSessions] 
                SET [Fin Session] = SYSDATETIME() 
                WHERE [ID Session] = @sessId
            `);

            const userReq = new sql.Request(transaction);
            userReq.input('uId', sql.Int, userId);
            await userReq.query(`
                UPDATE [dbo].[TUtilisateurs] 
                SET [Session] = NULL 
                WHERE [ID Utilisateur] = @uId
            `);

            await transaction.commit();
            return { success: true };
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    } catch (error) {
        console.error("Erreur SQL Logout:", error);
        throw error;
    }
}
module.exports = {
    login,
    logout,
    getMe
};