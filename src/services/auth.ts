import argon2 from 'argon2';
import { UserModel } from '../models/users';
import { UserAlreadyExistsError ,UnauthorizedError} from '../utils/apperrors';
import jwt from 'jsonwebtoken';


//were going to be importing crypto from nodejs. 
import crypto from 'crypto';
import {Types,mongo} from 'mongoose';
import { refreshTokenModel } from '../models/refreshToken';
import {env} from '../config/env';


//this is for the later worksheets
export interface AuthToekns{
    accessToken:string;//short lived jwt
    refreshToken:string;//long lived random string - allwing sessions not to expire
}

//what we put inside the toke. 
//remember can read the payload 
//so never put anything secret like the password has in here 

export interface TokenPayload{
    sub:string; //the user's _id
    email:string;
    name:string;//username 
}

export interface PublicUser{
    _id:string;
    name:string;
    email:string;
}

//QWASP minum settings for Argon2id: 19mib memory 
//iterations, 1 thread

const hasOptions ={
    type:argon2.argon2id,
    memoryCost:19456,
    timeCost:2,
    parallelism:1,
 //never seen this structure before. very weird 
} as const;



export class AuthService{
    //this is the register secction
    async register(name:string,email:string,password:string):
    Promise<PublicUser>{
        const passwordHash = await argon2.hash(password, hasOptions);
    try{
     const user = await UserModel.create({name,email,passwordHash});
        //building the response by hand so the hash never leaves the server
        return {_id :user._id.toString(), name:user.name,email:user.email};
    }catch(error){
        if(error instanceof mongo.MongoServerError && error.code === 11000){
         throw new UserAlreadyExistsError();
    } 
    throw error;
    }   
}
    createToken(payload:TokenPayload):string{
        return jwt.sign(payload, env.jwtSecret, {
            algorithm: 'HS256',
            expiresIn: env.jwtExpiresIN as jwt.SignOptions['expiresIn'],
        });
    }


    verifyToken(token:string):TokenPayload{
        //pin in the algorthim so a token cant choose its own (e.g. none)
        return jwt.verify(token,env.jwtSecret,{algorithms:['HS256']}) as TokenPayload;
    }

    async login(email:string,password:string): Promise<AuthToekns>{
        const user = await UserModel.findOne({email}).select('+passwordHash')

        if(!user){
            throw new UnauthorizedError("Invalid emial or password");
        }
        const valid = await argon2.verify(user.passwordHash, password);
        if(!valid) throw new UnauthorizedError("Invalid email or password");

        //raised the hast since the user was registered,
        //need to rehash while they have their plain-text password 
        if(argon2.needsRehash(user.passwordHash , hasOptions)){
            user.passwordHash = await argon2.hash(password,hasOptions);
            await user.save();
        }
        return  this.issueTokens(user);
    }
    async getUserById(id:string):Promise<PublicUser>{
        const user = await UserModel.findById(id).lean();
        if(!user) throw new UnauthorizedError('User Not Found');
        return {_id:user._id.toString(),name:user.name,email:user.email};
    }

    //this is the new part of the worksheets
    //SAH 256 (not argon2) is fine here tokens is long and random 
    //nothing but brute force an a fast hash lets us look it up directly 
    private hashRefreshToken(token:string):string{
        return crypto.createHash('sha256').update(token).digest('hex');
    }

    //creating a new access token 
    private async issueTokens(user:{_id:Types.ObjectId,email:string,name:string}):Promise<AuthToekns>{
        const refreshToken = crypto.randomBytes(32).toString('base64');

        await refreshTokenModel.create({
            tokenHash:this.hashRefreshToken(refreshToken),
            userId:user._id,
            expiresAt:new Date(Date.now()+7*24*60*60*1000),//7 days
        });
        const accessToken = this.createToken({
            sub:user._id.toString(),
            email:user.email,
            name:user.name,
        });
        return {accessToken,refreshToken};

    }
    //this is the refresh token part of the worksheets 
    async refresh(refreshToken:string):Promise<AuthToekns>{
        const stored = await refreshTokenModel.findOneAndDelete({
            tokenHash:this.hashRefreshToken(refreshToken),
        })
        if(!stored||stored.expiresAt < new Date()){
            throw new UnauthorizedError('Invalid refresh token');
        }

        const user = await UserModel.findById(stored.userId);
        if(!user) throw new UnauthorizedError('User not found');
        return this.issueTokens(user);
    }
    //deleting the stored refresh token means it can never be used again,
    //even if someome copied the cookies
    async logout(refreshToken:string):Promise<void>{
        await refreshTokenModel.deleteOne({
            tokenHash:this.hashRefreshToken(refreshToken),
        });
    }
} 