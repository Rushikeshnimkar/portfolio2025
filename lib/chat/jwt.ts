import jwt from "jsonwebtoken";
import { ApiError } from "@/lib/server/api";
function secret(){if(!process.env.JWT_SECRET)throw new ApiError(503,"Chat authentication is not configured.");return process.env.JWT_SECRET;}
export function verifyToken(token:string){try{return {valid:true,payload:jwt.verify(token,secret(),{algorithms:["HS256"]})};}catch{return {valid:false};}}
export function generateToken(payload:object){return jwt.sign(payload,secret(),{algorithm:"HS256",expiresIn:(process.env.JWT_EXPIRY||"1m") as jwt.SignOptions["expiresIn"]});}
