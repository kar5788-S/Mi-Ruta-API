import mongoose from "mongoose";
import { resources } from "../../shared/resources.js";

const mongooseTypes = {
  string: String,
  number: Number,
  boolean: Boolean,
};

export const resourceModels = Object.fromEntries(
  Object.entries(resources).map(([resourceName, definition]) => {
    const fields = {
      id: { type: Number, required: true, unique: true },
    };
    for (const [fieldName, rules] of Object.entries(definition.fields)) {
      fields[fieldName] = {
        type: mongooseTypes[rules.type],
        required: rules.required,
        ...(rules.default !== undefined ? { default: rules.default } : {}),
        ...(rules.min !== undefined ? { min: rules.min } : {}),
        ...(rules.enum ? { enum: rules.enum } : {}),
        ...(rules.type === "string" ? { trim: true } : {}),
      };
    }
    const schema = new mongoose.Schema(fields, {
      collection: resourceName,
      timestamps: true,
      versionKey: false,
      toJSON: {
        transform(_document, returnedObject) {
          delete returnedObject._id;
          return returnedObject;
        },
      },
    });
    for (const uniqueFields of definition.unique || []) {
      const options = { unique: true };
      if (uniqueFields.some((field) => definition.fields[field].type === "string")) {
        options.collation = { locale: "es", strength: 2 };
      }
      schema.index(Object.fromEntries(uniqueFields.map((field) => [field, 1])), options);
    }
    const modelName = `MiRuta${resourceName[0].toUpperCase()}${resourceName.slice(1)}`;
    return [resourceName, mongoose.models[modelName] || mongoose.model(modelName, schema)];
  }),
);
