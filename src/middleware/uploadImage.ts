import { AuthenticatedRequest } from "./authMiddleware";
import { NextFunction, Response } from "express";


const uploadImage = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {

}

export default uploadImage;