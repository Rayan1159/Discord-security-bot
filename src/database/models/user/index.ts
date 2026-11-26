import {
  Model,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional
} from "sequelize";

import { sequelize } from "../..";

class User extends Model<
    InferAttributes<User>, 
    InferCreationAttributes<User>
> {
    declare id: CreationOptional<number>
    declare uuid: string
    declare guild_id: string
    declare verified: CreationOptional<boolean>
}

User.init(
    {
      id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        uuid: {
            type: DataTypes.STRING,
            allowNull: false
        },
        guild_id: {
            type: DataTypes.STRING,
            allowNull: false
        },
        verified: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        }
}, {
    freezeTableName: false,
    timestamps: false,
    sequelize: sequelize,
    indexes: [
        {
            unique: true,
            fields: ["uuid", "guild_id"]
        }
    ]
})


export default User;
