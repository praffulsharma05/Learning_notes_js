import { Buffer } from "node:buffer";

const id: string = "rest-106";

const encryptedId = Buffer.from(id).toString("base64");

console.log(encryptedId); 
  