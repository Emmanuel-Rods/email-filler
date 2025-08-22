import fs from "fs";
import path from "path";

const errorsFile = path.resolve("errors.json");

export function logger(args) {
  // Read existing errors or start with an empty array
  let errors = [];
  if (fs.existsSync(errorsFile)) {
    try {
      const data = fs.readFileSync(errorsFile, "utf-8");
      errors = JSON.parse(data);
      if (!Array.isArray(errors)) errors = [];
    } catch (err) {
      errors = [];
    }
  }

  // Append new error with timestamp
  const errorEntry = {
    timestamp: new Date().toISOString(),
    ...args,
  };
  errors.push(errorEntry);

  // Save back to file
  fs.writeFileSync(errorsFile, JSON.stringify(errors, null, 2), "utf-8");
}
