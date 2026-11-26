import User from "../database/models/user";

export default async function isVerified(uuid: string, guild_id: string): Promise<boolean> {
    const user: User | null = await User.findOne({
        where: {
            uuid: uuid,
            guild_id: guild_id
        }
    })

    if (!user) {
        return false;
    }

    return user.verified;
}
