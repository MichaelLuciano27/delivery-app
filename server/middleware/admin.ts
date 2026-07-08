import { NextFunction, Request, Response } from "express";
import { prisma } from "../config/prisma.js";


const admin = async (req: Request, res: Response, next: NextFunction) => {
    try {
        
        const userId = req.user?.id;
        if(!userId) {
            return res.status(401).json({message: "Usuario no autenticado"});
        }

        const user = await prisma.user.findUnique({where: {id: userId}});

        if(!user) {
            return res.status(404).json({message: "Usuario no encontrado"});
        }

        const adminEmails = process.env.ADMIN_EMAILS ?
         process.env.ADMIN_EMAILS.split(",").map((e)=>e.trim().toLocaleLowerCase()) : [] ;


        if(adminEmails.includes(user.email.toLocaleLowerCase())) {
            if(req.user) req.user.isAdmin = true;
            next();
            return res.status(403).json({message: "Acceso denegado. Se requiere privilegios de administrador"});
        } else {
        }
    } catch (error: any) {
        console.error(error);
        return res.status(500).json({message: "Verificación de administrador fallida", error: error.message});

    }

}

export default admin;