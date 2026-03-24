import jwt, { type SignOptions } from "jsonwebtoken";

import "dotenv/config";


const secret = process.env.JWT_SECRET;
const options: SignOptions = {
    expiresIn: "3d",
}

export const generateToken = (payload: object) => {
    if (!secret) {
        throw new Error("JWT_SECRET is not defined");
    }
    return jwt.sign(payload, secret, options);
}
export const verifyToken = (token: string) => {
    if (!secret) {
        throw new Error("JWT_SECRET is not defined");
    }
    return jwt.verify(token, secret);
}