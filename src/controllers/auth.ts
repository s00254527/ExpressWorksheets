import { CookieOptions, Request,Response } from "express";
import { AuthService } from "../services/auth";

const REFRESH_COOKIE_NAME = 'refreshToken';

const authService = new AuthService();

//this is the refresh token 
const refreshCookieOptions : CookieOptions = {
    httpOnly:true,
    secure:false,//set to true in production
    sameSite:'strict',
    path:'/api/v1/auth',
    maxAge:7*24*60*60*1000,//7 days
};
export class AuthController{

    register = async (req:Request,  res:Response):Promise<void>=>{
        const {name,email,password} = req.body;
        const user = await authService.register(name,email,password);
        res.status(201).json(user);

    };
    login = async (req:Request, res:Response): Promise<void> =>{
        const {email,password} = req.body;
        const token = await authService.login(email,password);
        res.cookie(REFRESH_COOKIE_NAME,token.refreshToken,refreshCookieOptions);
        res.status(200).json({token});
    }
    me = async (req:Request,res:Response):Promise<void> =>{
        const user = await authService. getUserById(req.user!.sub);
        res.status(200).json(user);
    }
}