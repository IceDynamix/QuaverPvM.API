import { Match, User, MatchResult } from "@prisma/client";

import prisma from "./config/prisma";
import Matching from "./matching";
import QuaverApi from "./quaver/quaverApi";
import Ranking from "./ranking";
import ModIdentifiers from "./quaver/ModIdentifiers";
import ModHelper from "./quaver/ModHelper";

const whitelistedMods = [
    ModIdentifiers.None,
    ModIdentifiers.NoSliderVelocity,
    ModIdentifiers.Speed05X,
    ModIdentifiers.Speed06X,
    ModIdentifiers.Speed07X,
    ModIdentifiers.Speed08X,
    ModIdentifiers.Speed09X,
    ModIdentifiers.Speed11X,
    ModIdentifiers.Speed12X,
    ModIdentifiers.Speed13X,
    ModIdentifiers.Speed14X,
    ModIdentifiers.Speed15X,
    ModIdentifiers.Speed16X,
    ModIdentifiers.Speed17X,
    ModIdentifiers.Speed18X,
    ModIdentifiers.Speed19X,
    ModIdentifiers.Speed20X,
    ModIdentifiers.Speed055X,
    ModIdentifiers.Speed065X,
    ModIdentifiers.Speed075X,
    ModIdentifiers.Speed085X,
    ModIdentifiers.Speed095X,
    ModIdentifiers.Mirror,
    ModIdentifiers.Speed105X,
    ModIdentifiers.Speed115X,
    ModIdentifiers.Speed125X,
    ModIdentifiers.Speed135X,
    ModIdentifiers.Speed145X,
    ModIdentifiers.Speed155X,
    ModIdentifiers.Speed165X,
    ModIdentifiers.Speed175X,
    ModIdentifiers.Speed185X,
    ModIdentifiers.Speed195X,
    ModIdentifiers.NoMiss,
    ModIdentifiers.NoMines,
];

const validGrades = ["S", "SS", "X"];

type SubmissionResponse = { success: Boolean; message: string };

export default class Submission {
    public static async submitMatch(user: User, resign: boolean = false): Promise<SubmissionResponse> {
        let match = await Matching.getOngoingMatch(user);
        if (!match) return { success: false, message: "No match ongoing? This shouldn't happen" };

        const updateResult = async (result: MatchResult) =>
            (match = await prisma.match.update({
                where: { matchId: match!.matchId },
                data: { result },
            }));

        // Temporarily set to non-ongoing value to prevent additional submissions from having any effect
        await updateResult("PROCESSING");

        let response: SubmissionResponse;
        if (resign === true) {
            response = { success: true, message: "Successfully submitted a loss" };
            await updateResult("RESIGN");
        } else {
            response = await Submission.scanRecentUserScores(match);
            if (response.success) await updateResult("WIN");
            else await updateResult("ONGOING");
        }

        if (response.success) await Ranking.handleMatchResult(match);

        return response;
    }

    public static async scanRecentUserScores(match: Match): Promise<SubmissionResponse> {
        let scores = await QuaverApi.getRecentUserScores(match.userId);
        return Submission.validateRecentUserScores(match, scores);
    }

    public static validateRecentUserScores(match: Match, scores: any[]): SubmissionResponse {
        scores = scores.filter((score: any) => new Date(score.timestamp) > match.createdAt);
        if (scores.length === 0)
            return {
                success: false,
                message: "No recent scores found",
            };

        scores = scores.filter((score: any) => score.map.id == match.mapId);
        if (scores.length === 0)
            return {
                success: false,
                message: `Found ${scores.length} recent score(s), but none match the correct map`,
            };

        scores = scores.filter((score: any) => Submission.scoreIsValid(score, match.mapRate));
        if (scores.length === 0)
            return {
                success: false,
                message: `Found recent scores on map, but invalid mods were used.`,
            };

        scores = scores.filter((score: any) => validGrades.includes(score.grade));
        if (scores.length === 0)
            return {
                success: false,
                message: `Found recent score on map, but required grade was not reached.`,
            };

        return {
            success: true,
            message: `Submitted ${scores[0].accuracy.toFixed(2)}% score as a win`,
        };
    }

    public static scoreIsValid(score: any, mapRate: number): boolean {
        const modifiers = Number(score.modifiers ?? 0);

        // Played rate was too low
        if (ModHelper.GetRateFromMods(modifiers) < mapRate) return false;

        let activatedMods = 0;

        for (const value of Object.values(ModIdentifiers)) {
            if (typeof value !== "number" || value === ModIdentifiers.None)
                continue;

            const mod = value as ModIdentifiers;

            if (!ModHelper.HasMod(modifiers, mod))
                continue;

            if (!whitelistedMods.includes(mod))
                return false;

            activatedMods += mod;
        }

        // Reject bits not present in ModIdentifiers (future or unknown mods)
        return activatedMods === modifiers;
    }
}
