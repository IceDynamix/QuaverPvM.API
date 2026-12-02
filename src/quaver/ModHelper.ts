import ModIdentifiers from "./ModIdentifiers";

const speedRates: [ModIdentifiers, number][] = [
    [ModIdentifiers.Speed05X, 0.5],
    [ModIdentifiers.Speed055X, 0.55],
    [ModIdentifiers.Speed06X, 0.6],
    [ModIdentifiers.Speed065X, 0.65],
    [ModIdentifiers.Speed07X, 0.7],
    [ModIdentifiers.Speed075X, 0.75],
    [ModIdentifiers.Speed08X, 0.8],
    [ModIdentifiers.Speed085X, 0.85],
    [ModIdentifiers.Speed09X, 0.9],
    [ModIdentifiers.Speed095X, 0.95],
    [ModIdentifiers.Speed105X, 1.05],
    [ModIdentifiers.Speed11X, 1.1],
    [ModIdentifiers.Speed115X, 1.15],
    [ModIdentifiers.Speed12X, 1.2],
    [ModIdentifiers.Speed125X, 1.25],
    [ModIdentifiers.Speed13X, 1.3],
    [ModIdentifiers.Speed135X, 1.35],
    [ModIdentifiers.Speed14X, 1.4],
    [ModIdentifiers.Speed145X, 1.45],
    [ModIdentifiers.Speed15X, 1.5],
    [ModIdentifiers.Speed155X, 1.55],
    [ModIdentifiers.Speed16X, 1.6],
    [ModIdentifiers.Speed165X, 1.65],
    [ModIdentifiers.Speed17X, 1.7],
    [ModIdentifiers.Speed175X, 1.75],
    [ModIdentifiers.Speed18X, 1.8],
    [ModIdentifiers.Speed185X, 1.85],
    [ModIdentifiers.Speed19X, 1.9],
    [ModIdentifiers.Speed195X, 1.95],
    [ModIdentifiers.Speed20X, 2.0],
];

export default class ModHelper {
    /**
     * Quaver modifiers are an int64 bitmask, but JavaScript's bitwise operators
     * truncate to 32 bits. Arithmetic supports mods up to 2^53, which covers
     * every current Quaver mod (the highest is 2^45).
     */
    public static HasMod(mods: number, mod: number): boolean {
        return Math.floor(mods / mod) % 2 === 1;
    }

    /**
     * Gets the audio rate value from mods.
     * @param mods
     * @constructor
     */
    public static GetRateFromMods(mods: number): number {
        for (const [mod, rate] of speedRates) {
            if (ModHelper.HasMod(mods, mod))
                return rate;
        }

        return 1.0;
    }
}
