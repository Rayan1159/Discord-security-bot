import {
  Model,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional
} from "sequelize";

import { sequelize } from "../..";

class BotSettings extends Model<
    InferAttributes<BotSettings>,
    InferCreationAttributes<BotSettings>
> {
    declare id: CreationOptional<number>
    declare server_id: string;
    declare autoMode: boolean;
}

BotSettings.init(
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        server_id: {
            type: DataTypes.STRING
        },
        autoMode: {
            type: DataTypes.BOOLEAN
        }
    }, {
        freezeTableName: false,
        timestamps: false,
        sequelize: sequelize
    }
)

export default BotSettings;