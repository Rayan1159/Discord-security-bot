import User from "../database/models/user";

export type VerifyStatus =
    | "verified"
    | "already verified"
    | "something went wrong";

export default async function verifyUser(uuid: string, guild_id: string): Promise<{ status: VerifyStatus }> {
    const [user, created] = await User.findOrCreate({
        where: {
            uuid: uuid,
            guild_id: guild_id
        },
        defaults: {
            uuid: uuid,
            guild_id: guild_id,
            verified: false
        }
    })

    if (!created && user.verified) {
        return {
            status: "already verified"
        };
    }

    user.verified = true;
    await user.save();

    if (user.verified) {
        return {
            status: "verified"
        }
    }

    return {
        status: "something went wrong"
    }
}
