import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import {RegisterUserDto} from './dto/register.dto.js';
import { JwtService } from '../../services/jwt.service.js';
import { randomUUID } from 'crypto';
const prisma = new PrismaClient();
const jwtService = new JwtService();
export class AuthService {

    private generateSessionTokens(
        user: { id: string; username: string; email: string },
        sessionId: string,
    ) {
        const accessToken = jwtService.signAccessToken({
            sub: user.id,
            username: user.username,
            email: user.email,
            sessionId,
        });

        const refreshToken = jwtService.signRefreshToken({
            sub: user.id,
            sessionId,
        });

        return { accessToken, refreshToken };
    }
    
    async register(data: RegisterUserDto) {
        const { username, email, password } = data;
        const existingUser = await prisma.user.findUnique({
            where: { OR: [{ username }, { email }] },
        });
        if (existingUser) {
            throw new Error(
                existingUser.username === data.username
                    ? 'Username already exists'
                    : 'Email already exists'
            );
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await prisma.user.create({
            data: {
                username,
                email,
                password: hashedPassword
            },
            select: { id: true, username: true, email: true },

        })
        const sessionId = randomUUID()
        const { accessToken, refreshToken } = this.generateSessionTokens(newUser, sessionId);
        return { user: newUser, accessToken, refreshToken };
    }
    
    async login(data: { email: string; password: string }) {
        const { email, password } = data;
        const user = await prisma.user.findUnique({
            where: { email }
        });
        if (!user) {
            throw new Error('Invalid email');
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            throw new Error('Invalid password');
        }
        const sessionId = randomUUID();
        const { accessToken, refreshToken } = this.generateSessionTokens(user, sessionId);
        return { user, accessToken, refreshToken };
    }

    async refreshSession(token: string) {
        const payload = jwtService.verifyRefreshToken(token);
        // if(!payload )
        const { accessToken, refreshToken } = this.generateSessionTokens(
            { id: payload.sub, username: '', email: '' },
            payload.sessionId
        );
        return { accessToken, refreshToken };
    }

    async logout(token: string) {
        const payload = jwtService.verifyRefreshToken(token);
        // Here you would typically remove the session from your database or mark it as invalid
        // For this example, we'll just return a success message
        return { message: 'Logged out successfully' };
    }
}