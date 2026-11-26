import {
  Model,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional
} from "sequelize";

import { sequelize } from "../..";

class Guild extends Model<
    InferAttributes<Guild>,
    InferCreationAttributes<Guild>
> {
    declare id: CreationOptional<number>
    declare server_name: string
    declare server_id: string
}

Guild.init(
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        server_name: {
            type: DataTypes.STRING
        },
        server_id: {
            type: DataTypes.STRING
        }
    }, {
        freezeTableName: false,
        timestamps: false,
        sequelize: sequelize
})

export default Guild;