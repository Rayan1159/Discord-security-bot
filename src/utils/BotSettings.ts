import BotSettings from "../database/models/bot-settings";

export type ToggleStatus =
    | "updated"
    | "same value"
    | "server not registered"
    | "something went wrong";

async function getServerSettings(server_id: string) {
    return BotSettings.findOne({
        where: {
            server_id: server_id
        }
    })
}

export async function autoModeEnabled(server_id: string) {
    const serverSettings = await getServerSettings(server_id);
    if (serverSettings === null) return;

    return serverSettings.autoMode;
}

export async function toggleAutoMode(server_id: string, bool: boolean): Promise<{ status: ToggleStatus }> {
    const serverSettings = await getServerSettings(server_id);
    if (serverSettings === null) {
        console.error(server_id, "is not registered")
        return {
            status: "server not registered"
        };
    }

    if (bool === serverSettings.autoMode) {
        return {
            status: "same value"
        };
    }

    serverSettings.autoMode = bool;
    await serverSettings.save();

    if (serverSettings.autoMode === bool) {
        return {
            status: "updated"
        }
    }

    return {
        status: "something went wrong"
    }
}
