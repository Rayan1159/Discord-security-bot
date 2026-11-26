import Guild from "../database/models/guild";

export default async function fetchGuildId(
    name: string
) {
    const data = await Guild.findOne({
        where: {
            server_name: name 
        }}
    )
    if (data === null) return; 

    return data.server_id;
}