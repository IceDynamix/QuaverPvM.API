import { Request, Response } from "express";
import prisma from "../config/prisma";
import Ranking from "../ranking";

export default class StatsController {
    public static async GET(req: Request, res: Response, next: Function) {
        const now = new Date();
        const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

        const [
            userCount,
            rankedUserCount,
            mapCount,
            rankedMapCount,
            matchCount,
            dailyMatchCount,
            dailyActiveUsers,
            monthlyMatchCount,
            monthlyActiveUsers,
        ] = await Promise.all([
            prisma.user.count({ where: { banned: false } }),
            prisma.user.count({
                where: {
                    banned: false,
                    matchesPlayed: { gte: Ranking.rankedMatchesPlayedUserThreshold },
                },
            }),
            prisma.map.count(),
            prisma.map.count({
                where: {
                    matchesPlayed: { gte: Ranking.rankedMatchesPlayedMapThreshold },
                },
            }),
            prisma.match.count(),
            prisma.match.count({ where: { createdAt: { gte: last24Hours } } }),
            prisma.match.findMany({
                where: { createdAt: { gte: last24Hours } },
                distinct: ["userId"],
                select: { userId: true },
            }),
            prisma.match.count({ where: { createdAt: { gte: last30Days } } }),
            prisma.match.findMany({
                where: { createdAt: { gte: last30Days } },
                distinct: ["userId"],
                select: { userId: true },
            }),
        ]);

        res.json({
            userCount,
            rankedUserCount,
            mapCount,
            rankedMapCount,
            matchCount,
            dailyMatchCount,
            dailyUserCount: dailyActiveUsers.length,
            monthlyMatchCount,
            monthlyUserCount: monthlyActiveUsers.length,
        });
    }
}
