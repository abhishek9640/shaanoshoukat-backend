import jwt from 'jsonwebtoken';
import config from '../config';

export const generateAccessToken = (userId: string, role: string): string => {
    return jwt.sign({ userId, role }, config.jwt.secret, {
        expiresIn: config.jwt.expire,
    } as jwt.SignOptions);
};

export const generateRefreshToken = (userId: string): string => {
    return jwt.sign({ userId }, config.jwt.refreshSecret, {
        expiresIn: config.jwt.refreshExpire,
    } as jwt.SignOptions);
};

export const verifyAccessToken = (token: string): any => {
    return jwt.verify(token, config.jwt.secret);
};

export const verifyRefreshToken = (token: string): any => {
    return jwt.verify(token, config.jwt.refreshSecret);
};
