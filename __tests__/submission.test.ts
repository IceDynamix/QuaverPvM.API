import { Match } from ".prisma/client";
import Submission from "../src/submission";
import ModIdentifiers from "../src/quaver/ModIdentifiers";

const makeScore = (modifiers: number) => ({
    id: 31903018,
    user_id: 1,
    map_md5: "19f79d845653817c21ab385a75134cf4",
    replay_md5: "",
    mode: 1,
    timestamp: "2021-11-19T05:23:19.086Z",
    is_personal_best: false,
    performance_rating: 40.55875664891827,
    modifiers,
    failed: false,
    total_score: 917104,
    accuracy: 97.07412719726562,
    max_combo: 1269,
    count_marvelous: 4824,
    count_perfect: 1321,
    count_great: 95,
    count_good: 51,
    count_okay: 23,
    count_miss: 30,
    count_minehit: 0,
    grade: "S",
    scroll_speed: 327,
    is_donator_score: false,
    tournament_game_id: 0,
    clan_id: null,
    map: {
        id: 27763,
        mapset_id: 3579,
        md5: "19f79d845653817c21ab385a75134cf4",
        game_mode: 1,
        artist: "UNDEAD CORPORATION",
        title: "The Empress",
        difficulty_name: "Extra Boss",
        creator_id: 7234,
        creator_username: "11Bit",
        ranked_status: 2,
    },
});

const mirror = ModIdentifiers.Mirror;
const speed11 = ModIdentifiers.Speed11X;
const speed105 = ModIdentifiers.Speed105X;
const speed115 = ModIdentifiers.Speed115X;
const speed195 = ModIdentifiers.Speed195X;
const noMiss = ModIdentifiers.NoMiss;
const noMines = ModIdentifiers.NoMines;
const nsv = ModIdentifiers.NoSliderVelocity;
const nln = ModIdentifiers.NoLongNotes;
const fullLn = ModIdentifiers.FullLN;

describe("Score Mod Validation", () => {
    test("Allow for uprate and mirror", () => {
        expect(Submission.scoreIsValid(makeScore(speed11 + mirror), 1.0)).toBeTruthy();
    });

    test("Allow for mirror", () => {
        expect(Submission.scoreIsValid(makeScore(mirror), 1.0)).toBeTruthy();
    });

    test("Allow for mirror on uprated map", () => {
        expect(Submission.scoreIsValid(makeScore(speed11 + mirror), 1.1)).toBeTruthy();
    });

    test("Allow for Nomod", () => {
        expect(Submission.scoreIsValid(makeScore(0), 1.0)).toBeTruthy();
    });

    test("Allow for uprate", () => {
        expect(Submission.scoreIsValid(makeScore(speed11), 1.0)).toBeTruthy();
    });

    test("Allow for high-bit uprate", () => {
        expect(Submission.scoreIsValid(makeScore(speed115), 1.1)).toBeTruthy();
    });

    test("Allow for 1.95x on a 1.2x map", () => {
        expect(Submission.scoreIsValid(makeScore(speed195), 1.2)).toBeTruthy();
    });

    test("Allow for NSV", () => {
        expect(Submission.scoreIsValid(makeScore(nsv), 1.0)).toBeTruthy();
    });

    test("Allow for NSV on uprated map", () => {
        expect(Submission.scoreIsValid(makeScore(speed11 + nsv), 1.1)).toBeTruthy();
    });

    test("Allow for NSV on uprated map with mirror", () => {
        expect(Submission.scoreIsValid(makeScore(speed11 + nsv + mirror), 1.1)).toBeTruthy();
    });

    test("Allow for NoMiss", () => {
        expect(Submission.scoreIsValid(makeScore(noMiss + speed115), 1.1)).toBeTruthy();
    });

    test("Allow for NoMines", () => {
        expect(Submission.scoreIsValid(makeScore(noMines), 1.0)).toBeTruthy();
    });

    test("Reject for rate below the map rate", () => {
        expect(Submission.scoreIsValid(makeScore(speed105), 1.1)).toBeFalsy();
    });

    test("Reject for invalid rate", () => {
        expect(Submission.scoreIsValid(makeScore(ModIdentifiers.Speed09X), 1.0)).toBeFalsy();
    });

    test("Reject for invalid mod", () => {
        expect(Submission.scoreIsValid(makeScore(nln), 1.0)).toBeFalsy();
    });

    test("Reject for FullLN", () => {
        expect(Submission.scoreIsValid(makeScore(fullLn), 1.0)).toBeFalsy();
    });

    test("Reject unknown mod bits", () => {
        expect(Submission.scoreIsValid(makeScore(2 ** 46), 1.0)).toBeFalsy();
    });
});

describe("Score Matching Validation", () => {
    const match: Match = {
        matchId: 1,
        createdAt: new Date("2021-11-19T05:21:19.086Z"),
        mapId: 27763,
        mapRate: 1.1,
        result: "PROCESSING",
        userId: 1,
    };

    test("Regular pass", () => {
        expect(Submission.validateRecentUserScores(match, [makeScore(speed11 + mirror)]).success).toBeTruthy();
    });

    test("High-bit uprate pass", () => {
        expect(Submission.validateRecentUserScores(match, [makeScore(speed115 + mirror)]).success).toBeTruthy();
    });

    test("Time check", () => {
        const modifiedScore = { ...makeScore(speed11 + mirror), timestamp: "2021-11-19T05:19:19.086Z" };
        expect(Submission.validateRecentUserScores(match, [modifiedScore]).success).toBeFalsy();
    });

    test("Map check", () => {
        const modifiedScore = makeScore(speed11 + mirror);
        modifiedScore.map.id += 1;
        expect(Submission.validateRecentUserScores(match, [modifiedScore]).success).toBeFalsy();
    });

    test("Mod check", () => {
        const modifiedScore = makeScore(speed11 + nln);
        expect(Submission.validateRecentUserScores(match, [modifiedScore]).success).toBeFalsy();
    });

    test("Grade check", () => {
        const modifiedScore = { ...makeScore(speed11 + mirror), grade: "A" };
        expect(Submission.validateRecentUserScores(match, [modifiedScore]).success).toBeFalsy();
    });
});
