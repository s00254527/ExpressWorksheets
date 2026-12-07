import { CookieOptions, Request,Response } from "express";
import { AuthService } from "../services/auth";
import {UnauthorizedError, UserAlreadyExistsError} from '../utils/apperrors';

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
    //this is the refresh token as apart of the contorller 
    refresh = async (req:Request,res:Response):Promise<void> =>{
        const oldToken = req.cookies?.[REFRESH_COOKIE_NAME];

        if(!oldToken) throw new UnauthorizedError('No refresh token provided');

        try{
            const {accessToken,refreshToken} = await authService.refresh(oldToken);
            res.cookie(REFRESH_COOKIE_NAME,refreshToken,refreshCookieOptions);
            res.status(200).json({accessToken});
        }catch(error){
            res.clearCookie(REFRESH_COOKIE_NAME,refreshCookieOptions);
            throw error;
        }
    }
    //this is the new logout to refresh and remove the cookie 
    logout = async (req:Request, res:Response):Promise<void> =>{
        const token = req.cookies?.[REFRESH_COOKIE_NAME];
        if(token) await authService.logout(token);

        res.clearCookie(REFRESH_COOKIE_NAME,refreshCookieOptions);
        res.sendStatus(204);
    }
}