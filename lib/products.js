import { ID, Query } from "appwrite";
import { databases } from "./appwrite";

const databaseId = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID;
const collectionId = process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_ID;

// CREATE
export async function createProduct(data) {
  return await databases.createDocument(databaseId, collectionId, ID.unique(), data);
}

// READ
export async function listProducts() {
  const res = await databases.listDocuments(databaseId, collectionId, [Query.orderDesc("$createdAt")]);
  return res.documents;
}

// UPDATE
export async function updateProduct(id, data) {
  return await databases.updateDocument(databaseId, collectionId, id, data);
}

// DELETE
export async function deleteProduct(id) {
  return await databases.deleteDocument(databaseId, collectionId, id);
}