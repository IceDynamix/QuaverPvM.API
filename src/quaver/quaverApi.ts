import Requester from "./requester";
import config from "../config/config";
import Redis from "../config/redis";

export default class QuaverApi {
    public static async getFullUser(id: number): Promise<any> {
        if (!id) return null;

        const redisKey = `quaver:user:${id}`;

        const cached = await Redis.get(redisKey);
        if (cached) {
            console.info(`Using cached Quaver user data for ${id}`);
            return JSON.parse(cached);
        }

        console.info("Requesting Quaver user data for " + id);
        const response: any = await Requester.GET(`${config.quaverApiBaseUrl}/v2/user/${id}`);
        if (response == null) return null;

        await Redis.setex(redisKey, 60 * 60, JSON.stringify(response.user));
        console.log(`Saved Quaver user data for ${id} to Redis`);

        return response.user;
    }

    public static async getRecentUserScores(id: number, mode: number = 1): Promise<any> {
        // No need to cache since the most recent data is required at all times
        const url = `${config.quaverApiBaseUrl}/v2/user/${id}/scores/${mode}/recent`;
        const response: any = await Requester.GET(url, { limit: 5 });
        if (response == null) return null;
        return response.scores;
    }

    public static async getMapSearch(search: string): Promise<object[] | null> {
        const url = `${config.quaverApiBaseUrl}/v2/mapset/search`;
        const response: any = await Requester.GET(url, { search, mode: 1, ranked_status: 2 });
        if (response == null) return null;
        return response.mapsets;
    }

    public static async getUserSearch(search: string): Promise<object[] | null> {
        const uriEncoded = encodeURIComponent(search);
        const url = `${config.quaverApiBaseUrl}/v2/user/search/${uriEncoded}`;
        const response: any = await Requester.GET(url);
        if (response == null) return null;
        return response.users;
    }
}
